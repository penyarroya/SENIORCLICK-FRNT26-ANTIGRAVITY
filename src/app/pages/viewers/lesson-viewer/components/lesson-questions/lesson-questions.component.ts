import { Component, Inject, PLATFORM_ID, input, output, signal, ViewChild, ElementRef, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { LessonQuestion, QuestionFilterType } from '../../../../../features/models/mantinace/lessons/lesson-model';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-lesson-questions',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './lesson-questions.component.html',
  styleUrls: ['./lesson-questions.component.scss']
})
export class LessonQuestionsComponent implements OnInit {
  // Inputs
  questions = input.required<LessonQuestion[]>();
  currentUserId = input<number | null>(null);
  pageId = input.required<number>();
  lessonTitle = input.required<string>();
  isSaving = input(false);
  
  // IA States (inputs - readonly)
  isAIThinking = input(false);
  isValidating = input(false);
  isProcessing = input(false);
  aiSuggestion = input<string | null>(null);
  showAISuggestion = input(false);
  
  // Outputs
  onAskQuestion = output<{ content: string; useAI: boolean }>();
  onAskQuestionWithManualAnswer = output<{ question: string; answer: string }>();  
  onAnswerQuestion = output<{ questionId: number; content: string }>();
  onResolveQuestion = output<number>();
  onDeleteQuestion = output<number>();
  onDeleteAnswer = output<{ answerId: number; questionId: number }>();
  onAcceptAISuggestion = output<void>();
  onRejectAISuggestion = output<void>();
  onEditRejectedQuestion = output<void>();
  
  // State signals (locales - se pueden modificar)
  newQuestion = signal('');
  newReply = signal('');
  isAnswering = signal<number | null>(null);
  // questionFilter = signal<'all' | 'unresolved' | 'resolved'>('all');
 questionFilter = signal<QuestionFilterType>('resolved');
  
  showQuestionForm = signal(false);
  
  // ✅ Nuevas signals para respuesta manual
  showManualAnswerForm = signal(false);
  manualAnswer = signal('');

  currentUserRole = input<string>('LEARNER');
  isBrowser: boolean;
  
  @ViewChild('questionTextarea') questionTextarea!: ElementRef<HTMLTextAreaElement>;
  @Output() onRestore = new EventEmitter<number>();

  
  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private dialog: MatDialog
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    console.log('🟢 isValidating recibido:', this.isValidating());
    console.log('🟢 isAIThinking recibido:', this.isAIThinking());
    console.log('🟢 Preguntas recibidas:', this.questions());
    this.questions().forEach(q => {
      console.log(`📝 Pregunta ID ${q.id}: "${q.content}"`);
      console.log(`   Respuestas: ${q.replies?.length || 0}`);
      if (q.replies && q.replies.length > 0) {
        console.log('   Detalle respuestas:', q.replies);
      }
    });
  }

  getFilteredQuestions(): LessonQuestion[] {
    const allQuestions = this.questions();
    switch (this.questionFilter()) {
      case 'unresolved': return allQuestions.filter(q => !q.resolved);
      case 'resolved': return allQuestions.filter(q => q.resolved);
      default: return allQuestions;
    }
  }
  
  isCurrentUser(userId: number): boolean {
    const currentId = this.currentUserId();
    return currentId !== null && currentId === userId;
  }
  
  submitQuestion(): void {
    const content = this.newQuestion().trim();
    if (!content) return;
    
    // Solo emitir el evento, NO cerrar el formulario
    this.onAskQuestion.emit({ content, useAI: true });
  }
  
  submitAnswer(questionId: number): void {
    const content = this.newReply().trim();
    if (!content) return;
    this.onAnswerQuestion.emit({ questionId, content });
    this.newReply.set('');
    this.isAnswering.set(null);
  }

  //
  canRestore(question: LessonQuestion): boolean {
    // Solo admin puede restaurar, y solo si está eliminada
    const isAdminOrTeacher = this.currentUserRole() === 'SUPER_ADMIN' || 
                            this.currentUserRole() === 'ADMIN' || 
                            this.currentUserRole() === 'TEACHER';
    return isAdminOrTeacher && question.active === false;
  }

  
  cancelAnswer(): void {
    this.newReply.set('');
    this.isAnswering.set(null);
  }
  
  cancelQuestion(): void {
    this.newQuestion.set('');
    this.showQuestionForm.set(false);
    this.showManualAnswerForm.set(false);
    this.manualAnswer.set('');
    this.onRejectAISuggestion.emit();
  }
  
  // ✅ CANCELAR RESPUESTA MANUAL
  cancelManualAnswer(): void {
    this.showManualAnswerForm.set(false);
    this.manualAnswer.set('');
    this.showQuestionForm.set(true);
    setTimeout(() => this.focusTextarea(), 100);
  }
  
  // ✅ ENVIAR PREGUNTA CON RESPUESTA MANUAL
  submitManualAnswer(): void {
    const answer = this.manualAnswer().trim();
    const question = this.newQuestion().trim();
    
    if (!answer || !question) return;
    
    // Emitir al padre para guardar pregunta + respuesta manual
    this.onAskQuestionWithManualAnswer.emit({ 
      question: question, 
      answer: answer 
    });
    
    // Limpiar y cerrar
    this.showManualAnswerForm.set(false);
    this.manualAnswer.set('');
    this.showQuestionForm.set(false);
    this.newQuestion.set('');
  }
  
  canDelete(questionAuthorId: number): boolean {
    const userId = this.currentUserId();
    const userRole = this.currentUserRole();
    
    const isAuthor = userId === questionAuthorId;
    const isAdminOrTeacher = userRole === 'ADMIN' || userRole === 'TEACHER' || userRole === 'SUPER_ADMIN';
    const canDelete = isAuthor || isAdminOrTeacher;
    
    console.log('🔍 Verificando permiso para eliminar:', {
      questionAuthorId,
      userId,
      userRole,
      isAuthor,
      isAdminOrTeacher,
      canDelete
    });
    
    return canDelete;
  }
  
  canDeleteReply(replyAuthorId: number): boolean {
    const userId = this.currentUserId();
    const userRole = this.currentUserRole();
    
    const isAuthor = userId === replyAuthorId;
    const isAdminOrTeacher = userRole === 'ADMIN' || userRole === 'TEACHER' || userRole === 'SUPER_ADMIN';
    
    return isAuthor || isAdminOrTeacher;
  }
  
  async deleteQuestion(questionId: number): Promise<void> {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Eliminar pregunta',
        message: '¿Estás seguro de que quieres eliminar esta pregunta?',
        icon: 'delete',
        confirmText: 'Sí, eliminar',
        cancelText: 'Cancelar',
        color: 'warn',
        type: 'warn'
      } as ConfirmDialogData
    });
    
    const result = await dialogRef.afterClosed().toPromise();
    if (result) {
      this.onDeleteQuestion.emit(questionId);
    }
  }
  
  async deleteAnswer(answerId: number, questionId: number): Promise<void> {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Eliminar respuesta',
        message: '¿Estás seguro de que quieres eliminar esta respuesta?',
        icon: 'delete',
        confirmText: 'Sí, eliminar',
        cancelText: 'Cancelar',
        color: 'warn',
        type: 'warn'
      } as ConfirmDialogData
    });
    
    const result = await dialogRef.afterClosed().toPromise();
    if (result) {
      this.onDeleteAnswer.emit({ answerId, questionId });
    }
  }
  
  resolveQuestion(questionId: number): void {
    this.onResolveQuestion.emit(questionId);
  }
  
  // ✅ ACEPTAR SUGERENCIA IA
  acceptAISuggestion(): void {
    this.onAcceptAISuggestion.emit();
  }
  
  // ✅ RECHAZAR SUGERENCIA IA - Mostrar formulario manual
  rejectAISuggestion(): void {
    // Emitir evento al padre para que sepa que se rechazó
    this.onRejectAISuggestion.emit();
    // Mostrar formulario de respuesta manual
    this.showManualAnswerForm.set(true);
    // Enfocar el textarea manual
    setTimeout(() => this.focusManualTextarea(), 100);
  }
  
  editRejectedQuestion(): void {
    this.onEditRejectedQuestion.emit();
  }

  //
  getResolvedCount(): number {
    return this.questions().filter(q => q.resolved === true && q.active !== false).length;
  }

  //
  getUnresolvedCount(): number {
    return this.questions().filter(q => q.resolved === false && q.active !== false).length;
  }
  
  openQuestionForm(): void {
    this.showQuestionForm.set(true);
    setTimeout(() => {
      this.focusTextarea();
    }, 200);
  }
  
  focusTextarea(): void {
    if (this.isBrowser && this.questionTextarea) {
      console.log('🎯 Enfocando textarea');
      this.questionTextarea.nativeElement.focus();
    } else {
      console.log('❌ Textarea no disponible');
    }
  }
  
  focusManualTextarea(): void {
    setTimeout(() => {
      const textarea = document.querySelector('.manual-answer-form textarea') as HTMLTextAreaElement;
      if (textarea) {
        textarea.focus();
      }
    }, 100);
  }
}
