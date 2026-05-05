import { Component, input, output, Inject, PLATFORM_ID, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { LessonData, ProgressStatus } from '../../../../../features/models/mantinace/lessons/lesson-model';
import { TruncatePipe } from '../../../../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-lesson-toolbar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatTooltipModule, MatProgressBarModule, TruncatePipe],
  templateUrl: './lesson-toolbar.component.html',
  styleUrls: ['./lesson-toolbar.component.scss']
})
export class LessonToolbarComponent {
//  
  lesson = input.required<LessonData>();
  progress = input.required<number>();
  isCompleted = input(false);
  isContentTabSelected = input(true);
  onBack = output<void>();
  
  isBrowser: boolean;
  
  // Computed para obtener el estado del progreso de forma segura
  progressStatus = computed<ProgressStatus | undefined>(() => this.lesson().progress?.status);
  
  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }
  
  getProgressIcon(): string {
    const status = this.progressStatus();
    if (!status) return 'radio_button_unchecked';
    const icons: Record<ProgressStatus, string> = {
      'not_started': 'radio_button_unchecked',
      'in_progress': 'pending',
      'completed': 'check_circle'
    };
    return icons[status];
  }
  
  getProgressText(): string {
    const status = this.progressStatus();
    if (!status) return 'No iniciada';
    const texts: Record<ProgressStatus, string> = {
      'not_started': 'No iniciada',
      'in_progress': 'En progreso',
      'completed': 'Completada'
    };
    return texts[status];
  }
}