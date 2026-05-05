// import { 
//   Component, ElementRef, ViewChild, input, signal, computed, 
//   effect, inject, PLATFORM_ID, ChangeDetectionStrategy, HostListener 
// } from '@angular/core';
// import { CommonModule, isPlatformBrowser } from '@angular/common';
// import { MatIconModule } from '@angular/material/icon';
// import { MatButtonModule } from '@angular/material/button';
// import { MatSliderModule } from '@angular/material/slider';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
// import { FormsModule } from '@angular/forms';
// import { SafeResourceUrl } from '@angular/platform-browser';

// @Component({
//   selector: 'app-video-player',
//   standalone: true,
//   imports: [
//     CommonModule, MatIconModule, MatButtonModule, 
//     MatSliderModule, MatProgressSpinnerModule, FormsModule
//   ],
//   templateUrl: './video-player.component.html',
//   styleUrl: './video-player.component.scss',
//   changeDetection: ChangeDetectionStrategy.OnPush
// })
// export class VideoPlayerComponent {
//   private readonly platformId = inject(PLATFORM_ID);
  
//   src = input.required<SafeResourceUrl | string>(); 
  
//   @ViewChild('videoPlayer') videoElement!: ElementRef<HTMLVideoElement>;
//   @ViewChild('playerContainer') playerContainer!: ElementRef<HTMLDivElement>;

//   isPlaying = signal(false);
//   currentTime = signal(0);
//   duration = signal(0);
//   isMuted = signal(false);
//   showControls = signal(true);
//   isLoading = signal(true);
//   isFullscreen = signal(false);
  
//   private controlsTimeout: any;

//   formattedTime = computed(() => this.formatTime(this.currentTime()));
//   formattedDuration = computed(() => this.formatTime(this.duration()));
  
//   urlFinal = computed(() => {
//     const url = this.src();
//     return (url as any).changingThisBreaksApplicationSecurity || url;
//   });

//   constructor() {
//     effect(() => {
//       const url = this.urlFinal();
//       if (isPlatformBrowser(this.platformId) && this.videoElement) {
//         const video = this.videoElement.nativeElement;
//         video.pause();
//         video.src = url;
//         video.load();
//         this.isPlaying.set(false);
//       }
//     });
//   }

//   @HostListener('window:keydown', ['$event'])
//   handleKeyboard(event: KeyboardEvent) {
//     if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
    
//     switch (event.key.toLowerCase()) {
//       case ' ': 
//       case 'k': event.preventDefault(); this.togglePlay(); break;
//       case 'f': this.toggleFullscreen(); break;
//       case 'm': this.toggleMute(); break;
//     }
//   }

//   async togglePlay(event?: Event) {
//     if (event) event.stopPropagation();
//     const video = this.videoElement.nativeElement;
//     if (video.paused) {
//       try {
//         await video.play();
//         this.isPlaying.set(true);
//       } catch (e) { console.error("Playback failed", e); }
//     } else {
//       video.pause();
//       this.isPlaying.set(false);
//     }
//   }

//   onTimeUpdate() { this.currentTime.set(this.videoElement.nativeElement.currentTime); }
//   onLoadedMetadata() { 
//     this.duration.set(this.videoElement.nativeElement.duration);
//     this.isLoading.set(false);
//   }

//   seek(value: number | null) {
//     if (value === null || !this.videoElement) return;
//     this.videoElement.nativeElement.currentTime = value;
//   }

//   toggleMute(event?: Event) {
//     if (event) event.stopPropagation();
//     this.isMuted.update(v => !v);
//     this.videoElement.nativeElement.muted = this.isMuted();
//   }

//   toggleFullscreen(event?: Event) {
//     if (event) event.stopPropagation();
//     const container = this.playerContainer.nativeElement;
//     if (!document.fullscreenElement) {
//       container.requestFullscreen().catch(err => console.error(err));
//     } else {
//       document.exitFullscreen();
//     }
//   }

//   @HostListener('document:fullscreenchange')
//   onFullscreenChange() { this.isFullscreen.set(!!document.fullscreenElement); }

//   handleMouseMove() {
//     this.showControls.set(true);
//     clearTimeout(this.controlsTimeout);
//     this.controlsTimeout = setTimeout(() => {
//       if (this.isPlaying()) this.showControls.set(false);
//     }, 2500);
//   }

//   private formatTime(time: number): string {
//     if (!time || isNaN(time)) return '0:00';
//     const min = Math.floor(time / 60);
//     const sec = Math.floor(time % 60);
//     return `${min}:${sec.toString().padStart(2, '0')}`;
//   }
// }

import { 
  Component, ElementRef, ViewChild, input, signal, computed, 
  inject, PLATFORM_ID, HostListener, ChangeDetectionStrategy 
} from '@angular/core';
import { CommonModule, isPlatformBrowser, DecimalPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSliderModule } from '@angular/material/slider';
import { FormsModule } from '@angular/forms';
import { SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-video-player',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatSliderModule, FormsModule],
  providers: [DecimalPipe],
  templateUrl: './video-player.component.html',
  styleUrl: './video-player.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VideoPlayerComponent {
  private readonly platformId = inject(PLATFORM_ID);
  src = input.required<SafeResourceUrl | string>(); 

  @ViewChild('videoPlayer') videoElement!: ElementRef<HTMLVideoElement>;

  // Señales de Estado
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  bufferEnd = signal(0);
  volume = signal(1);
  isMuted = signal(false);
  showControls = signal(true);
  playbackRate = signal(1);
  lastAction = signal<'play' | 'pause' | null>(null);

  urlFinal = computed(() => {
    const raw = this.src();
    return (raw as any).changingThisBreaksApplicationSecurity || raw;
  });

  // Porcentajes para la barra de YouTube
  progressPct = computed(() => (this.currentTime() / this.duration()) * 100 || 0);
  bufferPct = computed(() => (this.bufferEnd() / this.duration()) * 100 || 0);

  // Formato de tiempo
  formatTime(t: number) {
    const mins = Math.floor(t / 60);
    const secs = Math.floor(t % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  togglePlay() {
    if (!isPlatformBrowser(this.platformId)) return;
    const v = this.videoElement.nativeElement;
    if (v.paused) {
      v.play();
      this.lastAction.set('play');
    } else {
      v.pause();
      this.lastAction.set('pause');
    }
    this.isPlaying.set(!v.paused);
    setTimeout(() => this.lastAction.set(null), 500);
  }

  updateBuffer() {
    const v = this.videoElement.nativeElement;
    if (v.buffered.length > 0) {
      this.bufferEnd.set(v.buffered.end(v.buffered.length - 1));
    }
  }

  onVolumeChange(val: number) {
    this.volume.set(val);
    this.videoElement.nativeElement.volume = val;
    this.isMuted.set(val === 0);
  }

  changeSpeed() {
    const rates = [1, 1.5, 2, 0.5];
    const next = rates[(rates.indexOf(this.playbackRate()) + 1) % rates.length];
    this.playbackRate.set(next);
    this.videoElement.nativeElement.playbackRate = next;
  }
}