import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { LessonProgress } from '../../../../../features/models/mantinace/lessons/lesson-model';

@Component({
  selector: 'app-lesson-progress',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './lesson-progress.component.html',
  styleUrls: ['./lesson-progress.component.scss']
})
export class LessonProgressComponent {
  
  progress = input.required<LessonProgress>();
  onMotivationChange = output<number>();
  
  getProgressIcon(): string {
    const icons: Record<string, string> = {
      'not_started': 'radio_button_unchecked',
      'in_progress': 'pending',
      'completed': 'check_circle'
    };
    return icons[this.progress().status] || 'radio_button_unchecked';
  }
  
  getProgressText(): string {
    const texts: Record<string, string> = {
      'not_started': 'No iniciada',
      'in_progress': 'En progreso',
      'completed': 'Completada'
    };
    return texts[this.progress().status] || 'No iniciada';
  }
  
  // lesson-progress.component.ts
  formatTime(minutes: number): string {
    if (!minutes || minutes === 0) return '0min';
    
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}min`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${mins}min`;
    }
  }
  
  setMotivation(value: number): void {
    this.onMotivationChange.emit(value);
  }
}