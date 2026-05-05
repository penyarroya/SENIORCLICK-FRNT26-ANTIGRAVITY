import { Component, input, ViewChild, ElementRef, Inject, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-lesson-audio',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTooltipModule],
  templateUrl: './lesson-audio.component.html',
  styleUrls: ['./lesson-audio.component.scss']
})
export class LessonAudioComponent {
  audioUrl = input.required<string>();
  isPlaying = signal(false);
  isBrowser: boolean;
  
  @ViewChild('audioPlayer') audioPlayer!: ElementRef<HTMLAudioElement>;
  
  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }
  
  toggleAudio(): void {
    if (!this.isBrowser || !this.audioPlayer) return;
    if (this.audioPlayer.nativeElement.paused) {
      this.audioPlayer.nativeElement.play();
      this.isPlaying.set(true);
    } else {
      this.audioPlayer.nativeElement.pause();
      this.isPlaying.set(false);
    }
  }
  
  restartAudio(): void {
    if (!this.isBrowser || !this.audioPlayer) return;
    this.audioPlayer.nativeElement.currentTime = 0;
  }
  
  onPlay(): void { this.isPlaying.set(true); }
  onPause(): void { this.isPlaying.set(false); }
}