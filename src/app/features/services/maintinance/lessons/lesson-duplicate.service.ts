// // services/lesson-duplicate.service.ts
// import { Injectable } from '@angular/core';
// import { LessonQuestion } from '../../../models/mantinace/lessons/lesson-model';
// import { IAService } from '../../../services/IA/ia.service';

// @Injectable({ providedIn: 'root' })
// export class LessonDuplicateService {
//   constructor(private iaService: IAService) {}

//   /**
//  * Encuentra preguntas similares usando algoritmo de similitud
//  */
//   // services/lesson-duplicate.service.ts

// /**
//  * Encuentra preguntas similares usando algoritmo de similitud
//  */
// findSimilarQuestion(newQuestion: string, existingQuestions: LessonQuestion[]): LessonQuestion | null {
//   if (!existingQuestions?.length) return null;
  
//   const normalizeText = (text: string): string => {
//     if (!text) return '';
//     return text
//       .toLowerCase()
//       .trim()
//       .replace(/\s+/g, ' ')
//       .replace(/[¿?¡!.,;:()"']/g, '')
//       .replace(/[áä]/g, 'a')
//       .replace(/[éë]/g, 'e')
//       .replace(/[íï]/g, 'i')
//       .replace(/[óö]/g, 'o')
//       .replace(/[úü]/g, 'u')
//       .replace(/ñ/g, 'n')
//       .replace(/[^\w\s]/g, '')
//       .trim();
//   };
  
//   const extractKeyWords = (text: string): string[] => {
//     const stopWords = ['qué', 'que', 'como', 'cómo', 'cuál', 'cual', 'donde', 'dónde', 
//                       'cuando', 'cuándo', 'porque', 'por qué', 'para', 'el', 'la', 'los', 
//                       'las', 'un', 'una', 'y', 'o', 'de', 'a', 'en', 'con', 'por', 'computadora'];
//     return text.split(/\s+/).filter(word => word.length > 3 && !stopWords.includes(word));
//   };
  
//   // Palabras que califican y restringen el significado
//   const qualifierWords = ['salida', 'entrada', 'almacenamiento', 'mixto', 'solo'];
  
//   const normalizedNew = normalizeText(newQuestion);
//   const wordsNew = extractKeyWords(normalizedNew);
//   const SIMILARITY_THRESHOLD = 0.6; // Umbbral más alto
  
//   let bestMatch: LessonQuestion | null = null;
//   let bestScore = 0;
  
//   for (const question of existingQuestions) {
//     if (!question.content) continue;
    
//     const normalizedExisting = normalizeText(question.content);
//     const wordsExisting = extractKeyWords(normalizedExisting);
    
//     // 1. Igualdad exacta
//     if (normalizedExisting === normalizedNew) return question;
    
//     // 2. Verificar diferencias en palabras calificadoras
//     const newQualifiers = this.getQualifierWords(normalizedNew, qualifierWords);
//     const existingQualifiers = this.getQualifierWords(normalizedExisting, qualifierWords);
    
//     // Si las palabras calificadoras son diferentes, NO es duplicado
//     if (!this.areQualifiersCompatible(newQualifiers, existingQualifiers)) {
//       continue; // Saltar esta pregunta, no es similar
//     }
    
//     // 3. Contención (solo si calificadores coinciden)
//     const shorter = normalizedNew.length < normalizedExisting.length ? normalizedNew : normalizedExisting;
//     const longer = normalizedNew.length < normalizedExisting.length ? normalizedExisting : normalizedNew;
    
//     if (longer.includes(shorter) && shorter.length > 10) {
//       return question;
//     }
    
//     // 4. Similitud
//     const commonWords = wordsNew.filter(word => wordsExisting.includes(word));
//     const wordSimilarity = wordsNew.length && wordsExisting.length 
//       ? commonWords.length / Math.max(wordsNew.length, wordsExisting.length) : 0;
    
//     const maxLength = Math.max(normalizedNew.length, normalizedExisting.length);
//     const lengthSimilarity = maxLength ? 1 - (Math.abs(normalizedNew.length - normalizedExisting.length) / maxLength) : 0;
    
//     const finalSimilarity = (wordSimilarity * 0.7) + (lengthSimilarity * 0.3);
    
//     if (finalSimilarity >= SIMILARITY_THRESHOLD && wordsNew.length > 1) {
//       if (finalSimilarity > bestScore) {
//         bestScore = finalSimilarity;
//         bestMatch = question;
//       }
//     }
//   }
  
//   return bestMatch && bestScore >= SIMILARITY_THRESHOLD ? bestMatch : null;
// }

// /**
//  * Extrae palabras calificadoras del texto
//  */
// private getQualifierWords(text: string, qualifierWords: string[]): string[] {
//   return qualifierWords.filter(word => text.includes(word));
// }

// /**
//  * Verifica si los calificadores son compatibles
//  * Una pregunta general (sin calificador) NO debe coincidir con una específica (con calificador)
//  */
//   private areQualifiersCompatible(newQualifiers: string[], existingQualifiers: string[]): boolean {
//     // Si ambas tienen los mismos calificadores, son compatibles
//     if (newQualifiers.length === existingQualifiers.length && 
//         newQualifiers.every(q => existingQualifiers.includes(q))) {
//       return true;
//     }
    
//     // Si la nueva pregunta NO tiene calificador pero la existente SÍ tiene, NO son compatibles
//     // Ej: "perifericos" vs "perifericos de salida" → NO compatible
//     if (newQualifiers.length === 0 && existingQualifiers.length > 0) {
//       return false;
//     }
    
//     // Si la nueva tiene calificador y la existente no, es compatible (más específico que general)
//     // Ej: "perifericos de salida" vs "perifericos" → SI compatible
//     if (newQualifiers.length > 0 && existingQualifiers.length === 0) {
//       return true;
//     }
    
//     // Si tienen calificadores diferentes, no son compatibles
//     // Ej: "salida" vs "entrada" → NO compatible
//     if (newQualifiers.some(q => !existingQualifiers.includes(q))) {
//       return false;
//     }
    
//     return true;
//   }



//   /**
//    * Verifica si dos textos tienen palabras calificadoras diferentes
//    */
//   private hasDifferentQualifier(text1: string, text2: string, qualifierWords: string[]): boolean {
//     const hasWord = (text: string, word: string) => text.includes(word);
    
//     for (const word of qualifierWords) {
//       const hasInText1 = hasWord(text1, word);
//       const hasInText2 = hasWord(text2, word);
      
//       // Si una tiene la palabra y la otra no, hay diferencia
//       if (hasInText1 !== hasInText2) {
//         return true;
//       }
//     }
    
//     return false;
//   }



//   /**
//    * Encuentra coincidencia exacta
//    */
//   findExactMatch(question: string, existingQuestions: LessonQuestion[]): LessonQuestion | null {
//     const normalizeText = (text: string) => text.toLowerCase().trim().replace(/[¿?¡!.,;:()"']/g, '');
//     const normalizedNew = normalizeText(question);
    
//     for (const existing of existingQuestions) {
//       if (normalizeText(existing.content) === normalizedNew) return existing;
//     }
//     return null;
//   }

//   /**
//    * Verifica duplicados usando IA
//    */
//   async checkWithAI(question: string, existingQuestions: LessonQuestion[]): Promise<{ isDuplicate: boolean; similarQuestion?: LessonQuestion }> {
//     if (!(await this.iaService.isAIAvailable()) || existingQuestions.length === 0) {
//       return { isDuplicate: false };
//     }
    
//     const recentQuestions = existingQuestions.slice(-10);
//     const prompt = `¿La siguiente pregunta es similar (semánticamente) a alguna de estas preguntas existentes?

// Pregunta nueva: "${question}"

// Preguntas existentes:
// ${recentQuestions.map((q, i) => `${i + 1}. ${q.content}`).join('\n')}

// Responde ÚNICAMENTE con un JSON:
// {"isDuplicate": true/false, "similarIndex": número índice (0-based) si es duplicado, sino -1}`;

//     try {
//       const aiResponse = await this.iaService.getAutoResponse(prompt, 'Verificación de duplicados');
//       const result = JSON.parse(aiResponse);
//       if (result.isDuplicate && result.similarIndex >= 0 && result.similarIndex < recentQuestions.length) {
//         return { isDuplicate: true, similarQuestion: recentQuestions[result.similarIndex] };
//       }
//     } catch (e) {
//       console.error('Error parseando respuesta IA:', e);
//     }
    
//     return { isDuplicate: false };
//   }

//   /**
//    * Verificación completa de duplicados (exacta + similitud + IA)
//    */
//   async checkForDuplicate(question: string, existingQuestions: LessonQuestion[]): Promise<{ isDuplicate: boolean; similarQuestion?: LessonQuestion }> {
//     if (existingQuestions.length === 0) return { isDuplicate: false };
    
//     // 1. Coincidencia exacta
//     const exactMatch = this.findExactMatch(question, existingQuestions);
//     if (exactMatch) return { isDuplicate: true, similarQuestion: exactMatch };
    
//     // 2. Similitud
//     const similarQuestion = this.findSimilarQuestion(question, existingQuestions);
//     if (similarQuestion) return { isDuplicate: true, similarQuestion: similarQuestion };
    
//     // 3. Verificación con IA
//     return await this.checkWithAI(question, existingQuestions);
//   }
// }








// services/lesson-duplicate.service.ts
import { Injectable } from '@angular/core';
import { LessonContribution, LessonQuestion } from '../../../models/mantinace/lessons/lesson-model';
import { IAService } from '../../../services/IA/ia.service';

@Injectable({ providedIn: 'root' })
export class LessonDuplicateService {
  constructor(private iaService: IAService) {}

  // ==================== MÉTODOS PARA PREGUNTAS ====================

  /**
   * Encuentra preguntas similares usando algoritmo de similitud
   */
  findSimilarQuestion(newQuestion: string, existingQuestions: LessonQuestion[]): LessonQuestion | null {
    if (!existingQuestions?.length) return null;
    
    const normalizeText = (text: string): string => {
      if (!text) return '';
      return text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/[¿?¡!.,;:()"']/g, '')
        .replace(/[áä]/g, 'a')
        .replace(/[éë]/g, 'e')
        .replace(/[íï]/g, 'i')
        .replace(/[óö]/g, 'o')
        .replace(/[úü]/g, 'u')
        .replace(/ñ/g, 'n')
        .replace(/[^\w\s]/g, '')
        .trim();
    };
    
    const extractKeyWords = (text: string): string[] => {
      const stopWords = ['qué', 'que', 'como', 'cómo', 'cuál', 'cual', 'donde', 'dónde', 
                        'cuando', 'cuándo', 'porque', 'por qué', 'para', 'el', 'la', 'los', 
                        'las', 'un', 'una', 'y', 'o', 'de', 'a', 'en', 'con', 'por', 'computadora'];
      return text.split(/\s+/).filter(word => word.length > 3 && !stopWords.includes(word));
    };
    
    const qualifierWords = ['salida', 'entrada', 'almacenamiento', 'mixto', 'solo'];
    const normalizedNew = normalizeText(newQuestion);
    const wordsNew = extractKeyWords(normalizedNew);
    const SIMILARITY_THRESHOLD = 0.6;
    
    let bestMatch: LessonQuestion | null = null;
    let bestScore = 0;
    
    for (const question of existingQuestions) {
      if (!question.content) continue;
      
      const normalizedExisting = normalizeText(question.content);
      const wordsExisting = extractKeyWords(normalizedExisting);
      
      if (normalizedExisting === normalizedNew) return question;
      
      const newQualifiers = this.getQualifierWords(normalizedNew, qualifierWords);
      const existingQualifiers = this.getQualifierWords(normalizedExisting, qualifierWords);
      
      if (!this.areQualifiersCompatible(newQualifiers, existingQualifiers)) {
        continue;
      }
      
      const shorter = normalizedNew.length < normalizedExisting.length ? normalizedNew : normalizedExisting;
      const longer = normalizedNew.length < normalizedExisting.length ? normalizedExisting : normalizedNew;
      
      if (longer.includes(shorter) && shorter.length > 10) {
        return question;
      }
      
      const commonWords = wordsNew.filter(word => wordsExisting.includes(word));
      const wordSimilarity = wordsNew.length && wordsExisting.length 
        ? commonWords.length / Math.max(wordsNew.length, wordsExisting.length) : 0;
      
      const maxLength = Math.max(normalizedNew.length, normalizedExisting.length);
      const lengthSimilarity = maxLength ? 1 - (Math.abs(normalizedNew.length - normalizedExisting.length) / maxLength) : 0;
      
      const finalSimilarity = (wordSimilarity * 0.7) + (lengthSimilarity * 0.3);
      
      if (finalSimilarity >= SIMILARITY_THRESHOLD && wordsNew.length > 1) {
        if (finalSimilarity > bestScore) {
          bestScore = finalSimilarity;
          bestMatch = question;
        }
      }
    }
    
    return bestMatch && bestScore >= SIMILARITY_THRESHOLD ? bestMatch : null;
  }

  /**
   * Encuentra coincidencia exacta
   */
  findExactMatch(question: string, existingQuestions: LessonQuestion[]): LessonQuestion | null {
    const normalizeText = (text: string) => text.toLowerCase().trim().replace(/[¿?¡!.,;:()"']/g, '');
    const normalizedNew = normalizeText(question);
    
    for (const existing of existingQuestions) {
      if (normalizeText(existing.content) === normalizedNew) return existing;
    }
    return null;
  }

  /**
   * Verifica duplicados usando IA
   */
  async checkWithAI(question: string, existingQuestions: LessonQuestion[]): Promise<{ isDuplicate: boolean; similarQuestion?: LessonQuestion }> {
    if (!(await this.iaService.isAIAvailable()) || existingQuestions.length === 0) {
      return { isDuplicate: false };
    }
    
    const recentQuestions = existingQuestions.slice(-10);
    const prompt = `¿La siguiente pregunta es similar (semánticamente) a alguna de estas preguntas existentes?

Pregunta nueva: "${question}"

Preguntas existentes:
${recentQuestions.map((q, i) => `${i + 1}. ${q.content}`).join('\n')}

Responde ÚNICAMENTE con un JSON:
{"isDuplicate": true/false, "similarIndex": número índice (0-based) si es duplicado, sino -1}`;

    try {
      const aiResponse = await this.iaService.getAutoResponse(prompt, 'Verificación de duplicados');
      const result = JSON.parse(aiResponse);
      if (result.isDuplicate && result.similarIndex >= 0 && result.similarIndex < recentQuestions.length) {
        return { isDuplicate: true, similarQuestion: recentQuestions[result.similarIndex] };
      }
    } catch (e) {
      console.error('Error parseando respuesta IA:', e);
    }
    
    return { isDuplicate: false };
  }

  /**
   * Verificación completa de duplicados (exacta + similitud + IA) para preguntas
   */
  async checkForDuplicate(question: string, existingQuestions: LessonQuestion[]): Promise<{ isDuplicate: boolean; similarQuestion?: LessonQuestion }> {
    if (existingQuestions.length === 0) return { isDuplicate: false };
    
    const exactMatch = this.findExactMatch(question, existingQuestions);
    if (exactMatch) return { isDuplicate: true, similarQuestion: exactMatch };
    
    const similarQuestion = this.findSimilarQuestion(question, existingQuestions);
    if (similarQuestion) return { isDuplicate: true, similarQuestion: similarQuestion };
    
    return await this.checkWithAI(question, existingQuestions);
  }

  // ==================== MÉTODOS PARA CONTRIBUCIONES ====================

  /**
   * Detecta si una contribución es duplicada (exacta o muy similar)
   */
  async checkForDuplicateContribution(
    newContent: string,
    existingContributions: LessonContribution[],
    similarityThreshold: number = 0.85
  ): Promise<{ isDuplicate: boolean; similarContribution?: LessonContribution }> {
    const normalizedNew = this.normalizeText(newContent);
    
    for (const contrib of existingContributions) {
      const normalizedExisting = this.normalizeText(contrib.content);
      if (normalizedNew === normalizedExisting) {
        return { isDuplicate: true, similarContribution: contrib };
      }
      if (normalizedNew.length > 20 && normalizedExisting.length > 20) {
        const similarity = this.calculateSimilarity(normalizedNew, normalizedExisting);
        if (similarity >= similarityThreshold) {
          return { isDuplicate: true, similarContribution: contrib };
        }
      }
    }
    return { isDuplicate: false };
  }

  // ==================== MÉTODOS AUXILIARES ====================

  private getQualifierWords(text: string, qualifierWords: string[]): string[] {
    return qualifierWords.filter(word => text.includes(word));
  }

  private areQualifiersCompatible(newQualifiers: string[], existingQualifiers: string[]): boolean {
    if (newQualifiers.length === existingQualifiers.length && 
        newQualifiers.every(q => existingQualifiers.includes(q))) {
      return true;
    }
    if (newQualifiers.length === 0 && existingQualifiers.length > 0) {
      return false;
    }
    if (newQualifiers.length > 0 && existingQualifiers.length === 0) {
      return true;
    }
    if (newQualifiers.some(q => !existingQualifiers.includes(q))) {
      return false;
    }
    return true;
  }

  private hasDifferentQualifier(text1: string, text2: string, qualifierWords: string[]): boolean {
    const hasWord = (text: string, word: string) => text.includes(word);
    for (const word of qualifierWords) {
      const hasInText1 = hasWord(text1, word);
      const hasInText2 = hasWord(text2, word);
      if (hasInText1 !== hasInText2) {
        return true;
      }
    }
    return false;
  }

  private normalizeText(text: string): string {
    return text.toLowerCase().trim().replace(/\s+/g, ' ');
  }

  private calculateSimilarity(a: string, b: string): number {
    const longer = a.length > b.length ? a : b;
    const shorter = a.length > b.length ? b : a;
    if (longer.length === 0) return 1.0;
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  private levenshteinDistance(a: string, b: string): number {
    const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));
    for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= b.length; j++) matrix[j][0] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + cost
        );
      }
    }
    return matrix[b.length][a.length];
  }
}