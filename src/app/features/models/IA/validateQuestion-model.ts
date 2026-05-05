// models/IA/validateQuestion-model.ts

export interface ResultQuestion {
  isValid: boolean;
  score: number;
  reason: string;
  suggestedQuestions?: string[];
}

// También puedes exportar otros tipos relacionados
export interface ValidateQuestionRequest {
  question: string;
  lessonContent: string;
  lessonTitle: string;
}

export interface ValidateQuestionResponse {
  data: ResultQuestion;
  message?: string;
  success: boolean;
}