import { Injectable, signal } from '@angular/core';
import { LessonData, LessonQuestion, LessonContribution } from '../../../models/mantinace/lessons/lesson-model';
import { ResultQuestion } from '../../../models/IA/validateQuestion-model';

@Injectable({ providedIn: 'root' })
export class LessonStateService {
  // Estado principal
  lesson = signal<LessonData | null>(null);
  isLoading = signal(true);
  
  // Navegación
  hasPrevious = signal(false);
  hasNext = signal(false);
  currentPageId = signal<number | null>(null);
  
  // Progreso
  scrollProgress = signal(0);
  isCompleted = signal(false);
  
  // UI
  currentTab = signal<'content' | 'resources' | 'questions' | 'contributions' | 'progress'>('content');
  isContentTabSelected = signal(true);
  isSaving = signal(false);
  currentUserRole = signal<string>('LEARNER');
  
  // Formularios
  newQuestion = signal('');
  newReply = signal('');
  newContribution = signal('');
  newContributionType = signal<'suggestion' | 'correction' | 'edit'>('suggestion');
  showQuestionForm = signal(false);
  isAnswering = signal<number | null>(null);
  questionFilter = signal<'all' | 'unresolved' | 'resolved'>('all');
  
  // IA
  isAIThinking = signal(false);
  aiSuggestion = signal<string | null>(null);
  showAISuggestion = signal(false);
  isValidating = signal(false);
  isProcessingQuestion = signal(false);  
  
  isContributionAIThinking = signal(false);
  aiContributionSuggestion = signal<string | null>(null);
  showContributionAISuggestion = signal(false);

  //
  showManualAnswerForm = signal(false);  
  
  // Usuario
  currentUserId = signal<number | null>(null);

  // Control de formularios
  isContributionSaving = signal(false);
  // Para contribuciones (si no existen)
  showContributionForm = signal(true);
  newContributionContent = signal('');
    
  // Métodos de actualización
  updateLesson(lesson: LessonData): void {
    this.lesson.set(lesson);
    this.isLoading.set(false);
  }
  
  updateProgress(progress: number): void {
    this.scrollProgress.set(progress);
  }
  
  updateCompleted(completed: boolean): void {
    this.isCompleted.set(completed);
  }
  
  updateLessonStatus(status: 'completed' | 'in_progress' | 'not_started'): void {
    this.lesson.update(lesson => {
      if (lesson?.progress) {
        return { ...lesson, progress: { ...lesson.progress, status } };
      }
      return lesson;
    });
  }
  
  addQuestion(question: LessonQuestion): void {
    this.lesson.update(lesson => {
      if (!lesson) return lesson;
      return {
        ...lesson,
        questions: [question, ...(lesson.questions || [])]
      };
    });
  }
  
  //
  addContribution(contribution: LessonContribution): void {
    this.lesson.update(lesson => {
      if (!lesson) return lesson;
      return {
        ...lesson,
        contributions: [contribution, ...(lesson.contributions || [])]
      };
    });
  }
}