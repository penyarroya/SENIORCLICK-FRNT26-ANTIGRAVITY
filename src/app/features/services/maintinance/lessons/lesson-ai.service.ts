// services/lesson-ai.service.ts
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { QuestionValidatorService } from '../../../services/IA/question-validator.service';
import { IAService } from '../../../services/IA/ia.service';
import { CommentService } from '../../../services/maintinance/comments/comment.service';
import { LessonData, LessonQuestion } from '../../../models/mantinace/lessons/lesson-model';
import { ResultQuestion } from '../../../models/IA/validateQuestion-model';

@Injectable({ providedIn: 'root' })
export class LessonAIService {
  constructor(
    private questionValidator: QuestionValidatorService,
    private iaService: IAService,
    private commentService: CommentService
  ) {}

  async validateQuestion(content: string, lessonData: LessonData): Promise<{ isValid: boolean; score: number; reason: string }> {
    const cleanContent = this.extractPlainText(lessonData.content);
    return await this.questionValidator.validateQuestion(content, cleanContent, lessonData.title);
  }

  async validateAnswer(content: string, questionContent: string, lessonData: LessonData): Promise<{ isValid: boolean; score: number; reason: string }> {
    const cleanContent = this.extractPlainText(lessonData.content);
    return await this.questionValidator.validateAnswer(content, questionContent, cleanContent, lessonData.title);
  }

  async getAutoResponse(question: string, lessonTitle: string): Promise<string> {
    return await this.iaService.getAutoResponse(question, lessonTitle);
  }

  async isAIAvailable(): Promise<boolean> {
    return await this.iaService.isAIAvailable();
  }

  async publishWithAI(
    questionContent: string,
    pageId: number,
    userId: number,
    aiResponse: string
  ): Promise<{ newQuestion: any; aiAnswer: any }> {
    const newQuestion = await firstValueFrom(
      this.commentService.save({
        content: questionContent,
        pageId: pageId,
        userId: userId,
        parentId: null,
        resolved: false
      })
    );

    const aiAnswer = await firstValueFrom(
      this.commentService.save({
        content: `🤖 **Respuesta IA:**\n\n${aiResponse}`,
        pageId: pageId,
        userId: userId,
        parentId: newQuestion.id,
        resolved: true
      })
    );

    await firstValueFrom(this.commentService.resolve(newQuestion.id));

    return { newQuestion, aiAnswer };
  }
 
  /**
   * Valida si una contribución es relevante para la lección
  */
  // ==================== MÉTODOS AUXILIARES PRIVADOS ====================

  /**
   * Limpia la respuesta de la IA (elimina prefijos, markdown, espacios sobrantes)
   */
  // private cleanAIResponse(raw: string): string {
  //   let cleaned = raw.trim();
  //   // Eliminar prefijos comunes (ej. "🤖 **Respuesta IA:**")
  //   cleaned = cleaned.replace(/^🤖\s*\*\*Respuesta IA:\*\*\s*\n*/i, '');
  //   // Eliminar bloques de código markdown (```json ... ```)
  //   cleaned = cleaned.replace(/```(\w+)?\n?/g, '').replace(/```/g, '');
  //   return cleaned.trim();
  // }


  private cleanAIResponse(raw: string): string {
    let cleaned = raw.trim();
    // Eliminar prefijos comunes
    cleaned = cleaned.replace(/^🤖\s*\*\*Respuesta IA:\*\*\s*\n*/i, '');
    // Eliminar bloques de código markdown
    cleaned = cleaned.replace(/```(\w+)?\n?/g, '').replace(/```/g, '');
    // ✅ Si solo queda "Respuesta vacía", devolver vacío
    if (cleaned.toLowerCase() === 'respuesta vacía') {
      return '';
    }
    return cleaned.trim();
  }

  /**
   * Extrae el texto plano del HTML de forma segura (para SSR)
   */
  private extractPlainText(html: string): string {
    if (!html) return '';
    if (typeof document === 'undefined') {
      // Modo servidor: eliminar etiquetas con regex simple
      return html.replace(/<[^>]*>/g, '');
    }
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  // ==================== MÉTODOS PÚBLICOS MEJORADOS ====================

  /**
   * Valida si una contribución es relevante para la lección
   */
  async validateContribution(content: string, lessonData: LessonData): Promise<ResultQuestion> {
    // Validar entrada
    if (!content || content.trim().length === 0) {
      return { isValid: false, score: 0, reason: 'La contribución está vacía.' };
    }

    // Extraer y limitar el contenido de la lección
    const lessonContentPlain = this.extractPlainText(lessonData.content);
    const maxContentLength = 2000;
    const lessonContentTrimmed = lessonContentPlain.length > maxContentLength
      ? lessonContentPlain.substring(0, maxContentLength) + '…'
      : lessonContentPlain;

    const prompt = `Evalúa si la siguiente contribución es relevante para la lección titulada "${lessonData.title}". Contenido de la lección: ${lessonContentTrimmed}. Contribución: "${content}". Responde ÚNICAMENTE con un objeto JSON válido que tenga esta estructura exacta: { "isValid": boolean, "score": number (0-100), "reason": "string" }. No incluyas texto adicional, markdown ni explicaciones.`;

    try {
      const rawResponse = await this.getAutoResponse(prompt, lessonData.title);
      const cleaned = this.cleanAIResponse(rawResponse);
      
      // ✅ Verificar si la respuesta es un mensaje de error o "Respuesta vacía"
      if (!cleaned || cleaned.length === 0 || cleaned.toLowerCase().startsWith('error') || cleaned.toLowerCase() === 'respuesta vacía') {
        console.warn('⚠️ La IA devolvió una respuesta inválida, usando fallback');
        return { isValid: true, score: 70, reason: 'No se pudo validar automáticamente.' };
      }
      
      // Intentar extraer JSON aunque haya texto alrededor
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.warn('⚠️ No se encontró JSON en la respuesta de IA');
        return { isValid: true, score: 70, reason: 'No se pudo validar automáticamente.' };
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      
      const isValid = typeof parsed.isValid === 'boolean' ? parsed.isValid : true;
      const score = typeof parsed.score === 'number' ? Math.min(100, Math.max(0, parsed.score)) : 70;
      const reason = typeof parsed.reason === 'string' ? parsed.reason : 'Evaluación automática.';

      return { isValid, score, reason };
    } catch (error) {
      console.error('Error validando contribución:', error);
      // Fallback seguro: permitir la contribución
      return { isValid: true, score: 70, reason: 'No se pudo validar automáticamente.' };
    }
  }



  /**
   * Genera una sugerencia de mejora para la contribución
   */
  async getContributionSuggestion(content: string, lessonTitle: string, contributionType: string): Promise<string> {
    if (!content || content.trim().length === 0) {
      return '';
    }

    const prompt = `Mejora la siguiente ${contributionType} para la lección "${lessonTitle}". Contribución original: "${content}". Devuelve ÚNICAMENTE el texto mejorado, sin explicaciones, sin prefijos, sin markdown, sin comillas adicionales. La mejora debe respetar el tono y estilo educativo.`;

    try {
      const rawSuggestion = await this.getAutoResponse(prompt, lessonTitle);
      let cleaned = this.cleanAIResponse(rawSuggestion);
      
      // ✅ Verificar si la respuesta es un mensaje de error
      if (cleaned.toLowerCase().startsWith('error') || cleaned.toLowerCase().includes('no se pudo')) {
        console.warn('⚠️ La IA devolvió un mensaje de error en lugar de sugerencia:', cleaned);
        return content;
      }

      // Si después de limpiar la sugerencia está vacía, devolver el original
      if (!cleaned || cleaned.length === 0 || cleaned.toLowerCase() === 'respuesta vacía') {
        return content;
      }

      // Evitar que la sugerencia sea exactamente igual al original
      if (cleaned === content.trim()) {
        return content;
      }

      return cleaned;
    } catch (error) {
      console.error('Error generando sugerencia de contribución:', error);
      return content;
    }
  }
}