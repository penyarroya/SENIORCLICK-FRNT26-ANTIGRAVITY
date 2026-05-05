// import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser } from '@angular/common';
// import { ResultQuestion } from '../../models/IA/validateQuestion-model';

// @Injectable({
//   providedIn: 'root'
// })
// export class QuestionValidatorService {
  
//   constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

//   /**
//    * Valida si una pregunta está relacionada con el contenido de la lección
//    */
//   async validateQuestion(question: string, lessonContent: string, lessonTitle: string): Promise<ResultQuestion> {
//     if (!isPlatformBrowser(this.platformId)) {
//       return {
//         isValid: true,
//         score: 100,
//         reason: 'Validación omitida en SSR'
//       };
//     }

//     return this.localValidation(question, lessonContent, lessonTitle);
//   }

//   /**
//    * Valida si una respuesta es coherente con la pregunta y la lección
//    */
//   async validateAnswer(answer: string, question: string, lessonContent: string, lessonTitle: string): Promise<ResultQuestion> {
//     if (!isPlatformBrowser(this.platformId)) {
//       return {
//         isValid: true,
//         score: 100,
//         reason: 'Validación omitida en SSR'
//       };
//     }

//     return this.localAnswerValidation(answer, question, lessonContent, lessonTitle);
//   }

//   /**
//    * Validación local para preguntas
//    */
//   // private localValidation(question: string, lessonContent: string, lessonTitle: string): ResultQuestion {
//   //   const questionLower = question.toLowerCase();
//   //   const contentLower = lessonContent.toLowerCase();
//   //   const titleLower = lessonTitle.toLowerCase();
    
//   //   const keywords = this.extractKeywords(contentLower);
    
//   //   let score = 0;
//   //   const matchedKeywords: string[] = [];
    
//   //   keywords.forEach(keyword => {
//   //     if (questionLower.includes(keyword)) {
//   //       score += 10;
//   //       matchedKeywords.push(keyword);
//   //     }
//   //   });
    
//   //   titleLower.split(' ').forEach(word => {
//   //     if (word.length > 3 && questionLower.includes(word)) {
//   //       score += 15;
//   //     }
//   //   });
    
//   //   const genericQuestions = [
//   //     'qué es', 'cómo funciona', 'para qué sirve', 'explica', 'definición',
//   //     'what is', 'how does', 'why is', 'explain', 'define', 'hola', 'gracias'
//   //   ];
    
//   //   genericQuestions.forEach(generic => {
//   //     if (questionLower.includes(generic) && questionLower.length < 30) {
//   //       score -= 20;
//   //     }
//   //   });
    
//   //   if (question.length < 10) {
//   //     return {
//   //       isValid: false,
//   //       score: 0,
//   //       reason: 'La pregunta es demasiado corta (mínimo 10 caracteres). Por favor, sé más específico.'
//   //     };
//   //   }
    
//   //   const hasSubstance = questionLower.split(' ').filter(w => w.length > 3).length >= 2;
//   //   if (!hasSubstance && score < 30) {
//   //     return {
//   //       isValid: false,
//   //       score: score,
//   //       reason: 'La pregunta parece no tener suficiente contenido. Formula una pregunta más específica sobre la lección.'
//   //     };
//   //   }
    
//   //   const isValid = score >= 30;
    
//   //   let reason = '';
//   //   if (isValid) {
//   //     reason = `✅ Pregunta válida (${score}% de relevancia). Relacionada con: ${matchedKeywords.slice(0, 3).join(', ')}`;
//   //   } else {
//   //     reason = `❌ La pregunta no está relacionada con el contenido de esta lección. Pregunta sobre: ${keywords.slice(0, 5).join(', ')}`;
//   //   }
    
//   //   console.log('📊 Validación pregunta:', { 
//   //     pregunta: question.substring(0, 50), 
//   //     score, 
//   //     isValid,
//   //     palabrasClave: matchedKeywords.slice(0, 3)
//   //   });
    
//   //   return {
//   //     isValid,
//   //     score,
//   //     reason,
//   //     suggestedQuestions: isValid ? undefined : this.generateSuggestions(lessonTitle)
//   //   };
//   // }



//   // En question-validator.service.ts - localValidation()
//   private localValidation(question: string, lessonContent: string, lessonTitle: string): ResultQuestion {
//     const questionLower = question.toLowerCase();
//     const contentLower = lessonContent.toLowerCase();
//     const titleLower = lessonTitle.toLowerCase();
    
//     // Extraer palabras clave del contenido
//     const keywords = this.extractKeywords(contentLower);
    
//     // Añadir palabras clave específicas adicionales basadas en el contenido
//     const additionalKeywords: string[] = [];
    
//     // Detectar si el contenido habla de periféricos
//     if (contentLower.includes('periféricos') || contentLower.includes('perifericos')) {
//       additionalKeywords.push('periféricos', 'perifericos', 'entrada', 'salida', 'teclado', 'mouse', 'monitor', 'impresora');
//     }
    
//     const allKeywords = [...keywords, ...additionalKeywords];
    
//     // Calcular puntuación de relevancia
//     let score = 0;
//     const matchedKeywords: string[] = [];
    
//     allKeywords.forEach(keyword => {
//       if (questionLower.includes(keyword)) {
//         score += 12; // Aumentado de 10 a 12
//         if (!matchedKeywords.includes(keyword)) matchedKeywords.push(keyword);
//       }
//     });
    
//     // Bonus especial para preguntas sobre periféricos si el contenido los menciona
//     if ((contentLower.includes('periféricos') || contentLower.includes('perifericos')) &&
//         (questionLower.includes('periférico') || questionLower.includes('periferico') || 
//         questionLower.includes('salida') || questionLower.includes('entrada'))) {
//       score += 25; // Bonus adicional
//       matchedKeywords.push('periféricos');
//     }
    
//     // Bonus por palabras del título
//     titleLower.split(' ').forEach(word => {
//       if (word.length > 3 && questionLower.includes(word)) {
//         score += 15;
//       }
//     });
    
//     // Penalización por preguntas genéricas
//     const genericQuestions = [
//       'qué es', 'cómo funciona', 'para qué sirve', 'explica', 'definición',
//       'what is', 'how does', 'why is', 'explain', 'define', 'hola', 'gracias'
//     ];
    
//     genericQuestions.forEach(generic => {
//       if (questionLower.includes(generic) && questionLower.length < 40) {
//         score -= 15;
//       }
//     });
    
//     // Validar longitud mínima
//     if (question.length < 10) {
//       return {
//         isValid: false,
//         score: 0,
//         reason: 'La pregunta es demasiado corta (mínimo 10 caracteres).'
//       };
//     }
    
//     // Reducir el umbral de 30 a 25 para preguntas sobre periféricos
//     let isValid = score >= 25;
    
//     // Bonus especial: si la pregunta es sobre periféricos y el contenido los menciona
//     if ((questionLower.includes('periférico') || questionLower.includes('periferico')) &&
//         (contentLower.includes('periféricos') || contentLower.includes('perifericos'))) {
//       isValid = true; // Forzar aceptación si el tema está en el contenido
//       score = Math.max(score, 35);
//     }
    
//     let reason = '';
//     if (isValid) {
//       reason = `✅ Pregunta válida (${score}% de relevancia). Relacionada con: ${matchedKeywords.slice(0, 3).join(', ')}`;
//     } else {
//       reason = `❌ La pregunta debe estar relacionada con el contenido. Palabras clave en la lección: ${keywords.slice(0, 5).join(', ')}`;
//     }
    
//     console.log('📊 Validación pregunta:', { 
//       pregunta: question.substring(0, 50), 
//       score, 
//       isValid,
//       palabrasClave: matchedKeywords.slice(0, 5)
//     });
    
//     return {
//       isValid,
//       score,
//       reason,
//       suggestedQuestions: isValid ? undefined : this.generateSuggestions(lessonTitle)
//     };
//   }



//   /**
//    * Validación local para respuestas
//    */
//   private localAnswerValidation(answer: string, question: string, lessonContent: string, lessonTitle: string): ResultQuestion {
//     const answerLower = answer.toLowerCase();
//     const questionLower = question.toLowerCase();
//     const contentLower = lessonContent.toLowerCase();
//     const titleLower = lessonTitle.toLowerCase();
    
//     // Extraer palabras clave
//     const questionKeywords = this.extractKeywords(questionLower);
//     const contentKeywords = this.extractKeywords(contentLower);
//     const titleKeywords = titleLower.split(' ').filter(w => w.length > 3);
    
//     let score = 0;
//     const matchedKeywords: string[] = [];
    
//     // La respuesta debe contener palabras clave de la pregunta
//     questionKeywords.forEach(keyword => {
//       if (answerLower.includes(keyword)) {
//         score += 15;
//         matchedKeywords.push(keyword);
//       }
//     });
    
//     // La respuesta debe contener palabras clave del contenido de la lección
//     contentKeywords.forEach(keyword => {
//       if (answerLower.includes(keyword)) {
//         score += 10;
//         if (!matchedKeywords.includes(keyword)) matchedKeywords.push(keyword);
//       }
//     });
    
//     // Bonus por palabras del título
//     titleKeywords.forEach(word => {
//       if (answerLower.includes(word)) {
//         score += 10;
//       }
//     });
    
//     // Penalización por respuestas demasiado cortas
//     if (answer.length < 15) {
//       return {
//         isValid: false,
//         score: Math.min(score, 20),
//         reason: 'La respuesta es demasiado corta (mínimo 15 caracteres). Por favor, desarrolla más tu respuesta.'
//       };
//     }
    
//     // Penalización por respuestas genéricas
//     const genericAnswers = ['no sé', 'no lo sé', 'no entiendo', 'no tengo idea', 'busca en google', 'ni idea'];
//     genericAnswers.forEach(generic => {
//       if (answerLower.includes(generic) && answer.length < 50) {
//         score -= 30;
//       }
//     });
    
//     // Decidir si es válida (mínimo 30 puntos)
//     const isValid = score >= 30;
    
//     let reason = '';
//     if (isValid) {
//       reason = `✅ Respuesta válida (${score}% de coherencia). Relacionada con: ${matchedKeywords.slice(0, 3).join(', ')}`;
//     } else {
//       reason = `❌ La respuesta no es coherente con la pregunta o el tema de la lección. Asegúrate de responder a la pregunta específica: "${question.substring(0, 50)}..."`;
//     }
    
//     console.log('📊 Validación respuesta:', { 
//       respuesta: answer.substring(0, 50), 
//       score, 
//       isValid,
//       palabrasClave: matchedKeywords.slice(0, 3)
//     });
    
//     return {
//       isValid,
//       score,
//       reason,
//       suggestedQuestions: isValid ? undefined : [
//         `Responde específicamente: "${question.substring(0, 50)}..."`,
//         'Relaciona tu respuesta con el contenido de la lección',
//         'Aporta información útil y relevante'
//       ]
//     };
//   }

//   /**
//    * Extrae palabras clave del contenido
//    */
//   private extractKeywords(content: string): string[] {
//     const stopWords = ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'pero', 'sin', 
//                        'sobre', 'entre', 'hacia', 'para', 'por', 'con', 'sin', 'de', 'a', 'en', 'que', 
//                        'es', 'son', 'fue', 'fueron', 'ser', 'estar', 'tener', 'haber', 'the', 'and', 'of',
//                        'to', 'in', 'for', 'on', 'with', 'by', 'at', 'from', 'is', 'are', 'was', 'were'];
    
//     const words = content.split(/\s+/);
//     const wordFreq = new Map<string, number>();
    
//     words.forEach(word => {
//       const cleanWord = word.replace(/[^\wáéíóúüñ]/gi, '').toLowerCase();
//       if (cleanWord.length > 3 && !stopWords.includes(cleanWord)) {
//         wordFreq.set(cleanWord, (wordFreq.get(cleanWord) || 0) + 1);
//       }
//     });
    
//     return Array.from(wordFreq.entries())
//       .sort((a, b) => b[1] - a[1])
//       .slice(0, 20)
//       .map(([word]) => word);
//   }

//   /**
//    * Genera sugerencias de preguntas
//    */
//   private generateSuggestions(lessonTitle: string): string[] {
//     return [
//       `¿Podrías explicar más sobre ${lessonTitle}?`,
//       `¿Cuáles son los conceptos clave de ${lessonTitle}?`,
//       `¿Cómo se aplica ${lessonTitle} en la práctica?`
//     ];
//   }
// }






import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ResultQuestion } from '../../models/IA/validateQuestion-model';
import { IAService } from './ia.service';

export interface QuestionWithResponse {
  question: string;
  validation: ResultQuestion;
  autoResponse?: string;
  manualResponse?: string;
  status: 'pending' | 'auto_answered' | 'manual_answered' | 'needs_review';
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class QuestionValidatorService {
  
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private iaService: IAService  // ← Inyectar IAService
  ) {}

  /**
   * Valida si una pregunta está relacionada con el contenido de la lección
   */
  async validateQuestion(question: string, lessonContent: string, lessonTitle: string): Promise<ResultQuestion> {
    if (!isPlatformBrowser(this.platformId)) {
      return {
        isValid: true,
        score: 100,
        reason: 'Validación omitida en SSR'
      };
    }

    return this.localValidation(question, lessonContent, lessonTitle);
  }

  /**
   * Valida si una respuesta es coherente con la pregunta y la lección
   */
  async validateAnswer(answer: string, question: string, lessonContent: string, lessonTitle: string): Promise<ResultQuestion> {
    if (!isPlatformBrowser(this.platformId)) {
      return {
        isValid: true,
        score: 100,
        reason: 'Validación omitida en SSR'
      };
    }

    return this.localAnswerValidation(answer, question, lessonContent, lessonTitle);
  }

  /**
   * 🆕 Procesa una pregunta completa: valida + obtiene respuesta automática de IA
   */
  async processQuestionWithAI(
    question: string, 
    lessonContent: string, 
    lessonTitle: string
  ): Promise<QuestionWithResponse> {
    
    const result: QuestionWithResponse = {
      question,
      validation: {
        isValid: false,
        score: 0,
        reason: ''
      },
      status: 'pending',
      timestamp: new Date()
    };

    // 1. Validar la pregunta
    const validation = await this.validateQuestion(question, lessonContent, lessonTitle);
    result.validation = validation;

    if (!validation.isValid) {
      result.status = 'needs_review';
      return result;
    }

    // 2. Obtener respuesta automática de IA
    const iaAvailable = await this.iaService.isAIAvailable();
    
    if (iaAvailable) {
      result.autoResponse = await this.iaService.getAutoResponse(question, lessonTitle);
      result.status = 'auto_answered';
    } else {
      result.status = 'needs_review';
    }

    return result;
  }

  /**
   * 🆕 Registra una respuesta manual del usuario y la valida
   */
  async submitManualResponse(
    question: string,
    manualAnswer: string,
    lessonContent: string,
    lessonTitle: string
  ): Promise<QuestionWithResponse> {
    
    const result: QuestionWithResponse = {
      question,
      validation: {
        isValid: false,
        score: 0,
        reason: ''
      },
      manualResponse: manualAnswer,
      status: 'pending',
      timestamp: new Date()
    };

    // Validar la respuesta manual
    const validation = await this.validateAnswer(manualAnswer, question, lessonContent, lessonTitle);
    result.validation = validation;

    if (validation.isValid) {
      result.status = 'manual_answered';
    } else {
      result.status = 'needs_review';
    }

    return result;
  }

  /**
   * 🆕 Obtiene respuesta combinada: primero intenta IA, luego permite respuesta manual
   */
  async getHybridResponse(
    question: string,
    lessonContent: string,
    lessonTitle: string,
    userManualResponse?: string
  ): Promise<{
    autoResponse?: string;
    manualResponse?: string;
    validation: ResultQuestion;
    isAIAvailable: boolean;
  }> {
    
    // Verificar disponibilidad de IA
    const isAIAvailable = await this.iaService.isAIAvailable();
    
    let autoResponse: string | undefined;
    let manualResponse: string | undefined;
    
    // Si hay respuesta manual del usuario, validarla
    let validation: ResultQuestion = {
      isValid: false,
      score: 0,
      reason: ''
    };

    if (userManualResponse) {
      validation = await this.validateAnswer(userManualResponse, question, lessonContent, lessonTitle);
      if (validation.isValid) {
        manualResponse = userManualResponse;
      }
    }
    
    // Si no hay respuesta manual válida y la IA está disponible, obtener respuesta automática
    if (!manualResponse && isAIAvailable) {
      autoResponse = await this.iaService.getAutoResponse(question, lessonTitle);
      validation = {
        isValid: true,
        score: 85,
        reason: 'Respuesta generada automáticamente por IA'
      };
    }
    
    return {
      autoResponse,
      manualResponse,
      validation,
      isAIAvailable
    };
  }

  /**
   * 🆕 Verifica si la IA está disponible
   */
  async isAIAvailable(): Promise<boolean> {
    return this.iaService.isAIAvailable();
  }

  /**
   * 🆕 Obtiene solo respuesta de IA (sin validación)
   */
  async getDirectAIResponse(question: string, context: string): Promise<string> {
    return this.iaService.getAutoResponse(question, context);
  }

  // ========== MÉTODOS DE VALIDACIÓN LOCAL (se mantienen igual) ==========

  /**
   * Validación local para preguntas
   */
  private localValidation(question: string, lessonContent: string, lessonTitle: string): ResultQuestion {
    const questionLower = question.toLowerCase();
    const contentLower = lessonContent.toLowerCase();
    const titleLower = lessonTitle.toLowerCase();
    
    // Extraer palabras clave del contenido
    const keywords = this.extractKeywords(contentLower);
    
    // Añadir palabras clave específicas adicionales basadas en el contenido
    const additionalKeywords: string[] = [];
    
    // Detectar si el contenido habla de periféricos
    if (contentLower.includes('periféricos') || contentLower.includes('perifericos')) {
      additionalKeywords.push('periféricos', 'perifericos', 'entrada', 'salida', 'teclado', 'mouse', 'monitor', 'impresora');
    }
    
    const allKeywords = [...keywords, ...additionalKeywords];
    
    // Calcular puntuación de relevancia
    let score = 0;
    const matchedKeywords: string[] = [];
    
    allKeywords.forEach(keyword => {
      if (questionLower.includes(keyword)) {
        score += 12;
        if (!matchedKeywords.includes(keyword)) matchedKeywords.push(keyword);
      }
    });
    
    // Bonus especial para preguntas sobre periféricos si el contenido los menciona
    if ((contentLower.includes('periféricos') || contentLower.includes('perifericos')) &&
        (questionLower.includes('periférico') || questionLower.includes('periferico') || 
         questionLower.includes('salida') || questionLower.includes('entrada'))) {
      score += 25;
      matchedKeywords.push('periféricos');
    }
    
    // Bonus por palabras del título
    titleLower.split(' ').forEach(word => {
      if (word.length > 3 && questionLower.includes(word)) {
        score += 15;
      }
    });
    
    // Penalización por preguntas genéricas
    const genericQuestions = [
      'qué es', 'cómo funciona', 'para qué sirve', 'explica', 'definición',
      'what is', 'how does', 'why is', 'explain', 'define', 'hola', 'gracias'
    ];
    
    genericQuestions.forEach(generic => {
      if (questionLower.includes(generic) && questionLower.length < 40) {
        score -= 15;
      }
    });
    
    // Validar longitud mínima
    if (question.length < 10) {
      return {
        isValid: false,
        score: 0,
        reason: 'La pregunta es demasiado corta (mínimo 10 caracteres).'
      };
    }
    
    // Reducir el umbral de 30 a 25 para preguntas sobre periféricos
    let isValid = score >= 25;
    
    // Bonus especial: si la pregunta es sobre periféricos y el contenido los menciona
    if ((questionLower.includes('periférico') || questionLower.includes('periferico')) &&
        (contentLower.includes('periféricos') || contentLower.includes('perifericos'))) {
      isValid = true;
      score = Math.max(score, 35);
    }
    
    let reason = '';
    if (isValid) {
      reason = `✅ Pregunta válida (${score}% de relevancia). Relacionada con: ${matchedKeywords.slice(0, 3).join(', ')}`;
    } else {
      reason = `❌ La pregunta debe estar relacionada con el contenido. Palabras clave en la lección: ${keywords.slice(0, 5).join(', ')}`;
    }
    
    console.log('📊 Validación pregunta:', { 
      pregunta: question.substring(0, 50), 
      score, 
      isValid,
      palabrasClave: matchedKeywords.slice(0, 5)
    });
    
    return {
      isValid,
      score,
      reason,
      suggestedQuestions: isValid ? undefined : this.generateSuggestions(lessonTitle)
    };
  }

  /**
   * Validación local para respuestas
   */
  private localAnswerValidation(answer: string, question: string, lessonContent: string, lessonTitle: string): ResultQuestion {
    const answerLower = answer.toLowerCase();
    const questionLower = question.toLowerCase();
    const contentLower = lessonContent.toLowerCase();
    const titleLower = lessonTitle.toLowerCase();
    
    // Extraer palabras clave
    const questionKeywords = this.extractKeywords(questionLower);
    const contentKeywords = this.extractKeywords(contentLower);
    const titleKeywords = titleLower.split(' ').filter(w => w.length > 3);
    
    let score = 0;
    const matchedKeywords: string[] = [];
    
    // La respuesta debe contener palabras clave de la pregunta
    questionKeywords.forEach(keyword => {
      if (answerLower.includes(keyword)) {
        score += 15;
        matchedKeywords.push(keyword);
      }
    });
    
    // La respuesta debe contener palabras clave del contenido de la lección
    contentKeywords.forEach(keyword => {
      if (answerLower.includes(keyword)) {
        score += 10;
        if (!matchedKeywords.includes(keyword)) matchedKeywords.push(keyword);
      }
    });
    
    // Bonus por palabras del título
    titleKeywords.forEach(word => {
      if (answerLower.includes(word)) {
        score += 10;
      }
    });
    
    // Penalización por respuestas demasiado cortas
    if (answer.length < 15) {
      return {
        isValid: false,
        score: Math.min(score, 20),
        reason: 'La respuesta es demasiado corta (mínimo 15 caracteres). Por favor, desarrolla más tu respuesta.'
      };
    }
    
    // Penalización por respuestas genéricas
    const genericAnswers = ['no sé', 'no lo sé', 'no entiendo', 'no tengo idea', 'busca en google', 'ni idea'];
    genericAnswers.forEach(generic => {
      if (answerLower.includes(generic) && answer.length < 50) {
        score -= 30;
      }
    });
    
    // Decidir si es válida (mínimo 30 puntos)
    const isValid = score >= 30;
    
    let reason = '';
    if (isValid) {
      reason = `✅ Respuesta válida (${score}% de coherencia). Relacionada con: ${matchedKeywords.slice(0, 3).join(', ')}`;
    } else {
      reason = `❌ La respuesta no es coherente con la pregunta o el tema de la lección. Asegúrate de responder a la pregunta específica: "${question.substring(0, 50)}..."`;
    }
    
    console.log('📊 Validación respuesta:', { 
      respuesta: answer.substring(0, 50), 
      score, 
      isValid,
      palabrasClave: matchedKeywords.slice(0, 3)
    });
    
    return {
      isValid,
      score,
      reason,
      suggestedQuestions: isValid ? undefined : [
        `Responde específicamente: "${question.substring(0, 50)}..."`,
        'Relaciona tu respuesta con el contenido de la lección',
        'Aporta información útil y relevante'
      ]
    };
  }

  /**
   * Extrae palabras clave del contenido
   */
  private extractKeywords(content: string): string[] {
    const stopWords = ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'pero', 'sin', 
                       'sobre', 'entre', 'hacia', 'para', 'por', 'con', 'sin', 'de', 'a', 'en', 'que', 
                       'es', 'son', 'fue', 'fueron', 'ser', 'estar', 'tener', 'haber', 'the', 'and', 'of',
                       'to', 'in', 'for', 'on', 'with', 'by', 'at', 'from', 'is', 'are', 'was', 'were'];
    
    const words = content.split(/\s+/);
    const wordFreq = new Map<string, number>();
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\wáéíóúüñ]/gi, '').toLowerCase();
      if (cleanWord.length > 3 && !stopWords.includes(cleanWord)) {
        wordFreq.set(cleanWord, (wordFreq.get(cleanWord) || 0) + 1);
      }
    });
    
    return Array.from(wordFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([word]) => word);
  }

  /**
   * Genera sugerencias de preguntas
   */
  private generateSuggestions(lessonTitle: string): string[] {
    return [
      `¿Podrías explicar más sobre ${lessonTitle}?`,
      `¿Cuáles son los conceptos clave de ${lessonTitle}?`,
      `¿Cómo se aplica ${lessonTitle} en la práctica?`
    ];
  }
}