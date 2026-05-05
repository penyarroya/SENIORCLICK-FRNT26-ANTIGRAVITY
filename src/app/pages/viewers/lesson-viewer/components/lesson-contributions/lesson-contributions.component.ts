import { Component, input, output, signal, Inject, PLATFORM_ID, ViewChild, ElementRef, effect, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { LessonContribution } from '../../../../../features/models/mantinace/lessons/lesson-model';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-lesson-contributions',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './lesson-contributions.component.html',
  styleUrls: ['./lesson-contributions.component.scss']
})
export class LessonContributionsComponent {
  // Inputs
  contributions = input.required<LessonContribution[]>();
  currentUserId = input.required<number>();
  isProcessing = input(false);           // guardando
  isAIThinking = input(false);           // IA generando sugerencia
  isValidating = input(false);           // validando relevancia
  aiSuggestion = input<string | null>(null);
  showAISuggestion = input(false);
  
  // Outputs
  onAddContribution = output<{ type: string; content: string }>();
  onAcceptAISuggestion = output<void>();
  onRejectAISuggestion = output<void>();
  onDeleteContribution = output<number>();
  onDownloadPDF = output();
  onDownloadSinglePDF = output<LessonContribution>();
  
  // State signals
  newContribution = signal('');
  showContributionForm = signal(true);
  isBrowser: boolean;

  @ViewChild('contributionTextarea') contributionTextarea!: ElementRef<HTMLTextAreaElement>;

  
  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private dialog: MatDialog
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    // No pongas afterNextRender ni effect aquí
  }

  // Limpia el textarea y enfoca (sin seleccionar)
  clearTextarea(): void {
    this.newContribution.set('');
    this.focusTextarea();
  }

  // Selecciona todo el texto y enfoca
  selectAllText(): void {
    if (this.isBrowser && this.contributionTextarea) {
      const el = this.contributionTextarea.nativeElement;
      if (!el.disabled) {
        el.focus();
        el.select();
      }
    }
  }

  // Enfoca el textarea (sin seleccionar)
  focusTextarea(): void {
    if (this.isBrowser && this.contributionTextarea) {
      const el = this.contributionTextarea.nativeElement;
      if (!el.disabled) {
        el.focus();
      }
    }
  }
 
  //
  focusTextareaAndSelect(): void {
    if (this.isBrowser && this.contributionTextarea) {
      const el = this.contributionTextarea.nativeElement;
      if (!el.disabled) {
        el.focus();
        el.select();
      }
    }
  }

  //
  clearAndFocusAfterSave(): void {
    this.newContribution.set('');
    this.showContributionForm.set(true);
    setTimeout(() => {
      if (this.contributionTextarea && !this.contributionTextarea.nativeElement.disabled) {
        this.contributionTextarea.nativeElement.focus();
      }
    }, 100);
  }

  getContributionIcon(type: string): string {
    return 'edit_note';  // Icono por defecto para todas las contribuciones
  }
  
  getStatusText(status: string): string {
    const texts: Record<string, string> = {
      'pending': 'Pendiente',
      'approved': 'Aprobada',
      'rejected': 'Rechazada'
    };
    return texts[status] || status;
  }
  
  isCurrentUser(authorId: number): boolean {
    return this.currentUserId() === authorId;
  }

  //
  cancelContribution(): void {
    this.newContribution.set('');
    this.showContributionForm.set(true);
    setTimeout(() => this.focusTextarea(), 150);
  }

  submitContribution(): void {
    const content = this.newContribution().trim();
    if (!content) return;
    this.onAddContribution.emit({
      type: 'suggestion',
      content: content
    });
    // No limpiar aquí (el padre se encarga después de guardar)
  }

  
  acceptAISuggestion(): void {
    this.onAcceptAISuggestion.emit();
  }
  
  rejectAISuggestion(): void {
    this.onRejectAISuggestion.emit();
  }
  
  async deleteContribution(id: number): Promise<void> {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Eliminar contribución',
        message: '¿Estás seguro de que quieres eliminar esta contribución?',
        icon: 'delete',
        confirmText: 'Sí, eliminar',
        cancelText: 'Cancelar',
        color: 'warn',
        type: 'warn'
      } as ConfirmDialogData
    });
    
    const result = await dialogRef.afterClosed().toPromise();
    if (result) {
      this.onDeleteContribution.emit(id);
    }
  }
  
  downloadAllPDF(): void {
    this.onDownloadPDF.emit();
  }
  
  downloadSinglePDF(contribution: LessonContribution): void {
    this.onDownloadSinglePDF.emit(contribution);
  }
}