import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-lesson-footer',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './lesson-footer.component.html',
  styleUrls: ['./lesson-footer.component.scss']
})
export class LessonFooterComponent {
  hasPrevious = input(false);
  hasNext = input(false);
  isCompleted = input(false);
  onPrevious = output<void>();
  onNext = output<void>();
  onToggleComplete = output<void>();
}