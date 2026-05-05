// streaming-player.component.ts
import {
  Component, ElementRef, ViewChild, input, signal, computed,
  inject, PLATFORM_ID, AfterViewInit, OnDestroy, output,
  effect, HostListener,
  OnInit
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSliderModule } from '@angular/material/slider';
import { FormsModule } from '@angular/forms';

interface Stats {
  bandwidth: number;
  resolution: string;
  droppedFrames: number;
  downloadSpeed: number;
}

interface HlsLevel {
  height: number;
  bitrate: number;
  name?: string;
}

@Component({
  selector: 'app-streaming-player',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatSliderModule, FormsModule],
  templateUrl: './streaming-player.component.html',
  styleUrls: ['./streaming-player.component.scss']
})
export class StreamingPlayerComponent implements AfterViewInit, OnDestroy, OnInit {
//  
  private readonly platformId = inject(PLATFORM_ID);
  private hls?: any;
  private dashPlayer?: any;
  private rafId: number | null = null;
  private autoHideTimer: any;
  private progressUpdateInterval: any;
  private statsInterval: any;
  private isInitializing = false;
  
  // ✅ NUEVO: Handler para fullscreen change
  private fullscreenChangeHandler: (() => void) | null = null;
  
  // Flag para saber si estamos en el navegador
  public isBrowser = isPlatformBrowser(this.platformId);
  
  // Flag para saber si el componente está hidratado
  public isHydrated = false;
  
  // Referencias a event listeners para limpieza
  private videoEventListeners: Array<{ event: string, handler: EventListener }> = [];

  // Inputs
  // src = input.required<string>();
  src = input<string>(''); 
  poster = input('');
  thumbnailsSprite = input('');
  preferHighestQuality = input(false);
  autoHideDelay = input(3000);
  enableStats = input(false);
  initialVolume = input(0.7);
  
  // Outputs
  onError = output<{ type: string; message: string; }>();
  onQualityChange = output<string>();
  onPlaybackEvent = output<string>();
  onTimeUpdate = output<number>();
  onEnded = output<void>();

  @ViewChild('videoPlayer') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('qualityMenu') qualityMenuRef!: ElementRef<HTMLDivElement>;

  // Estado reactivo
  isPlaying = signal(false);
  isMuted = signal(false);
  volume = signal(this.initialVolume());
  currentTime = signal(0);
  duration = signal(0);
  bufferEnd = signal(0);
  availableLevels = signal<HlsLevel[]>([]);
  currentQualityLabel = signal('Auto');
  showControls = signal(true);
  isFullscreen = signal(false);
  errorMessage = signal<string | null>(null);
  isLoading = signal(true);
  isSeeking = signal(false);
  
  stats = signal<Stats>({
    bandwidth: 0,
    resolution: '',
    droppedFrames: 0,
    downloadSpeed: 0
  });
  
  hoverTime = signal<number | null>(null);

  // Computed properties
  volumeIcon = computed(() => {
    if (this.isMuted() || this.volume() === 0) return 'volume_off';
    if (this.volume() < 0.3) return 'volume_mute';
    if (this.volume() < 0.7) return 'volume_down';
    return 'volume_up';
  });

  progressPercentage = computed(() => 
    (this.currentTime() / this.duration()) * 100 || 0
  );

  bufferPercentage = computed(() => 
    (this.bufferEnd() / this.duration()) * 100 || 0
  );

  formattedCurrentTime = computed(() => this.formatTime(this.currentTime()));
  formattedDuration = computed(() => this.formatTime(this.duration()));


  constructor() {
    
    // ✅ ESTE effect DETECTA CUANDO LA URL CAMBIA
    effect(() => {
      const newSrc = this.src();
      
      if (this.isBrowser && newSrc && this.videoElement?.nativeElement) {
        this.initPlayer();
      }
    });
  }

  ngOnInit() {
  }

  //
  ngAfterViewInit() {
    
    if (!this.isBrowser) return;
    
    // ✅ NUEVO: Escuchar cambios de pantalla completa
    this.fullscreenChangeHandler = this.onFullscreenChange.bind(this);
    document.addEventListener('fullscreenchange', this.fullscreenChangeHandler);
    
    this.setupVideoEvents();
    this.startProgressUpdate();
    
    // Solo iniciar si hay URL disponible
    const url = this.src();
    if (url) {
      this.initPlayer();
    }
  }

  ngOnDestroy() {
    this.cleanup();
  }

  // --- LIMPIEZA ---
  private cleanup() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.progressUpdateInterval) clearInterval(this.progressUpdateInterval);
    if (this.statsInterval) clearInterval(this.statsInterval);
    clearTimeout(this.autoHideTimer);
    
    // ✅ NUEVO: Limpiar event listener de pantalla completa
    if (this.fullscreenChangeHandler) {
      document.removeEventListener('fullscreenchange', this.fullscreenChangeHandler);
      this.fullscreenChangeHandler = null;
    }
    
    if (this.videoElement?.nativeElement) {
      this.videoEventListeners.forEach(({ event, handler }) => {
        this.videoElement.nativeElement.removeEventListener(event, handler);
      });
    }
    this.videoEventListeners = [];
    
    this.destroyPlayer();
  }

  // ✅ NUEVO: Manejador de cambios de pantalla completa
  private onFullscreenChange(): void {
    const isFullscreen = !!document.fullscreenElement;
    this.isFullscreen.set(isFullscreen);
  }

  // --- SETUP DE EVENTOS ---
  private setupVideoEvents() {
    if (!this.isBrowser || !this.videoElement?.nativeElement) return;
    
    const video = this.videoElement.nativeElement;
    
    const addSafeEventListener = (event: string, handler: EventListener) => {
      video.addEventListener(event, handler);
      this.videoEventListeners.push({ event, handler });
    };
    
    addSafeEventListener('waiting', () => this.isLoading.set(true));
    addSafeEventListener('canplay', () => this.isLoading.set(false));
    addSafeEventListener('playing', () => this.isLoading.set(false));
    addSafeEventListener('ended', () => {
      this.onEnded.emit();
      this.isPlaying.set(false);
    });
    addSafeEventListener('volumechange', () => this.handleVolumeChange());
    addSafeEventListener('progress', () => this.updateBufferProgress());
  }

  private handleVolumeChange() {
    if (!this.isBrowser) return;
    const video = this.videoElement.nativeElement;
    this.volume.set(video.volume);
    this.isMuted.set(video.muted);
  }

  private updateBufferProgress() {
    if (!this.isBrowser) return;
    const video = this.videoElement.nativeElement;
    if (video.buffered.length > 0) {
      const bufferedEnd = video.buffered.end(video.buffered.length - 1);
      this.bufferEnd.set(bufferedEnd);
    }
  }

  // --- INICIALIZACIÓN ---
  private async initPlayer() {
    // Evitar inicializaciones múltiples
    if (this.isInitializing) {
      return;
    }
    
    const url = this.src();
    
    if (!url) {
      return;
    }
    
    this.isInitializing = true;
    this.isLoading.set(true);
    this.errorMessage.set(null);
    
    try {
      const video = this.videoElement.nativeElement;
      
      video.pause();
      video.src = '';
      video.load();
      video.volume = this.volume();
      video.muted = this.isMuted();

      const extension = url.split('.').pop()?.toLowerCase();
      
      if (extension === 'm3u8') {
        await this.initHls(url, video);
      } else if (extension === 'mpd') {
        await this.initDash(url, video);
      } else {
        await this.initDirectVideo(url, video);
      }
    } catch (error) {
      this.handleError('init_error', error);
    } finally {
      this.isInitializing = false;
    }
  }

  //
  private async initDirectVideo(url: string, video: HTMLVideoElement): Promise<void> {
    return new Promise((resolve, reject) => {
      // 🔥 USA normalizeUrl AQUÍ 🔥
      const normalizedUrl = this.normalizeUrl(url);

      video.src = normalizedUrl;
      video.load();
      
      // Añade este evento para ver errores específicos
      video.onerror = (e) => {
        console.error('❌ Error de video:', e);
        console.error('❌ video.error:', video.error);
        reject(video.error);
      };

      //
      
      video.src = normalizedUrl;
      video.load();
      
      const onLoadedMetadata = () => {
        this.duration.set(video.duration);
        video.removeEventListener('loadedmetadata', onLoadedMetadata);
        resolve();
      };
      
      const onError = () => {
        video.removeEventListener('error', onError);
        reject(video.error);
      };
      
      const onCanPlay = () => {
        this.isLoading.set(false);
        video.removeEventListener('canplay', onCanPlay);
        resolve();
      };
      
      video.addEventListener('loadedmetadata', onLoadedMetadata);
      video.addEventListener('error', onError);
      video.addEventListener('canplay', onCanPlay);
      
      setTimeout(() => {
        if (video.readyState > 0 && !this.duration()) {
          this.duration.set(video.duration || 0);
          resolve();
        }
      }, 3000);
    });
  }

  //
  private async initHls(url: string, video: HTMLVideoElement) {
    try {
      const HlsModule = await import('hls.js');
      const Hls = HlsModule.default;
      
      // 🔥 USA normalizeUrl AQUÍ 🔥
      const normalizedUrl = this.normalizeUrl(url);
      
      if (!Hls.isSupported()) {
        video.src = normalizedUrl;
        return;
      }

      if (this.hls) this.hls.destroy();
      
      this.hls = new Hls({
        capLevelToPlayerSize: true,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
        startLevel: this.preferHighestQuality() ? -1 : 0,
        debug: false
      });
      
      this.hls.loadSource(normalizedUrl);
      this.hls.attachMedia(video);
      
      this.setupHlsEvents();
    } catch (err) {
      console.error('Error loading hls.js:', err);
      this.handleError('hls_error', err);
    }
  }

  private setupHlsEvents() {
    if (!this.hls) return;
    
    this.hls.on('hlsManifestParsed', (_: any, data: any) => {
      this.availableLevels.set(data.levels || []);
      this.startStatsCollection();
    });
    
    this.hls.on('hlsLevelSwitched', (_: any, data: any) => {
      const level = this.hls?.levels[data.level];
      const label = level ? `${level.height}p` : 'Auto';
      this.currentQualityLabel.set(label);
      this.onQualityChange.emit(label);
    });
    
    this.hls.on('hlsError', (_: any, data: any) => {
      if (!data.fatal) return;
      this.handleError('hls_error', data);
    });
    
    this.hls.on('hlsMediaAttached', () => {
      this.isLoading.set(false);
    });
  }

  //
  private async initDash(url: string, video: HTMLVideoElement) {
    try {
      const dashModule = await import('dashjs');
      const MediaPlayer = dashModule.MediaPlayer;
      
      // 🔥 USA normalizeUrl AQUÍ 🔥
      const normalizedUrl = this.normalizeUrl(url);
      
      if (this.dashPlayer) this.dashPlayer.reset();
      
      this.dashPlayer = MediaPlayer().create();
      this.dashPlayer.initialize(video, normalizedUrl, true);
      this.dashPlayer.updateSettings({
        streaming: {
          abr: { autoSwitchBitrate: { video: true } }
        }
      });
      
      this.dashPlayer.on('playbackEnded', () => {
        this.onEnded.emit();
        this.isPlaying.set(false);
      });
      
      this.dashPlayer.on('manifestLoaded', () => {
        this.isLoading.set(false);
      });
      
      this.startStatsCollection();
    } catch (err) {
      console.error('Error loading dashjs:', err);
      this.handleError('dash_error', err);
    }
  }


  private startStatsCollection() {
    if (!this.isBrowser || !this.enableStats()) return;
    
    if (this.statsInterval) clearInterval(this.statsInterval);
    
    this.statsInterval = setInterval(() => {
      this.updateStats();
    }, 2000);
  }

  // Añade este método en tu StreamingPlayerComponent
  private normalizeUrl(url: string): string {
    if (!url) return '';
    
    // Si ya es una URL completa (http, https), devolverla igual
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    
    // Si es ruta relativa, añadir el origen del navegador
    // Ej: '/video/archivo.mp4' -> 'http://localhost:4200/video/archivo.mp4'
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${url.startsWith('/') ? url : '/' + url}`;
    }
    
    return url;
  }

  private updateStats() {
    if (!this.isBrowser || !this.enableStats()) return;
    
    const video = this.videoElement?.nativeElement;
    if (!video) return;
    
    let bandwidth = 0;
    let downloadSpeed = 0;
    
    if (this.hls && this.hls.bandwidthEstimate) {
      bandwidth = this.hls.bandwidthEstimate;
      downloadSpeed = Math.round(bandwidth / 1000);
    }
    
    const resolution = video.videoWidth && video.videoHeight 
      ? `${video.videoWidth}x${video.videoHeight}` 
      : 'N/A';
    
    let droppedFrames = 0;
    if ('webkitDroppedFrameCount' in video) {
      droppedFrames = (video as any).webkitDroppedFrameCount || 0;
    } else if ('mozParsedFrames' in video) {
      const parsedFrames = (video as any).mozParsedFrames || 0;
      const decodedFrames = (video as any).mozDecodedFrames || 0;
      droppedFrames = Math.max(0, decodedFrames - parsedFrames);
    }
    
    this.stats.set({
      bandwidth: bandwidth,
      resolution: resolution,
      droppedFrames: droppedFrames,
      downloadSpeed: downloadSpeed
    });
  }

  private destroyPlayer() {
    if (this.hls) {
      this.hls.destroy();
      this.hls = undefined;
    }
    if (this.dashPlayer) {
      this.dashPlayer.reset();
      this.dashPlayer = undefined;
    }
  }

  private handleError(type: string, error: any) {
    const message = this.getErrorMessage(type, error);
    this.errorMessage.set(message);
    this.onError.emit({ type, message });
    this.isLoading.set(false);
    
    console.error(`[${type}]`, error);
  }

  private getErrorMessage(type: string, error: any): string {
    const errors: Record<string, string> = {
      init_error: 'Error al iniciar el reproductor',
      hls_error: 'Error al cargar el stream HLS',
      dash_error: 'Error al cargar el stream DASH',
      media_error: 'Error al cargar el video',
      unsupported: 'Formato no soportado',
      play_error: 'Error al reproducir el video'
    };
    return errors[type] || 'Error desconocido';
  }

  private startProgressUpdate() {
    if (!this.isBrowser) return;
    
    if (this.progressUpdateInterval) clearInterval(this.progressUpdateInterval);
    
    this.progressUpdateInterval = setInterval(() => {
      const video = this.videoElement?.nativeElement;
      if (video && !this.isSeeking()) {
        this.currentTime.set(video.currentTime);
        this.onTimeUpdate.emit(video.currentTime);
      }
    }, 250);
  }

  // --- CONTROLES PÚBLICOS ---
  togglePlay() {
    if (!this.isBrowser) return;
    
    const video = this.videoElement.nativeElement;
    
    if (video.paused) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          if (error.name === 'NotAllowedError') {
            this.errorMessage.set('Haz clic en el reproductor para reproducir');
            this.showControls.set(true);
            setTimeout(() => {
              if (this.errorMessage() === 'Haz clic en el reproductor para reproducir') {
                this.errorMessage.set(null);
              }
            }, 3000);
          } else {
            this.handleError('play_error', error);
          }
        });
      }
    } else {
      video.pause();
    }
    
    this.isPlaying.set(!video.paused);
    this.onPlaybackEvent.emit(this.isPlaying() ? 'play' : 'pause');
    
    if (this.isPlaying()) {
      this.resetAutoHideTimer();
    }
  }

  seekTo(time: number) {
    if (!this.isBrowser) return;
    
    const clampedTime = Math.min(Math.max(0, time), this.duration());
    this.isSeeking.set(true);
    this.videoElement.nativeElement.currentTime = clampedTime;
    this.currentTime.set(clampedTime);
    
    setTimeout(() => this.isSeeking.set(false), 100);
  }

  setVolume(value: number) {
    if (!this.isBrowser) return;
    
    const clampedVol = Math.min(1, Math.max(0, value));
    this.volume.set(clampedVol);
    this.videoElement.nativeElement.volume = clampedVol;
    
    if (clampedVol === 0) {
      this.isMuted.set(true);
      this.videoElement.nativeElement.muted = true;
    } else if (this.isMuted()) {
      this.isMuted.set(false);
      this.videoElement.nativeElement.muted = false;
    }
  }

  toggleMute() {
    if (!this.isBrowser) return;
    
    const video = this.videoElement.nativeElement;
    const newMutedState = !this.isMuted();
    
    this.isMuted.set(newMutedState);
    video.muted = newMutedState;
    
    if (!newMutedState && this.volume() === 0) {
      this.setVolume(0.7);
    }
  }

  async toggleFullscreen() {
    if (!this.isBrowser) return;
    
    const element = this.videoElement.nativeElement.parentElement?.parentElement;
    if (!element) return;
    
    try {
      if (!document.fullscreenElement) {
        await element.requestFullscreen();
        // ✅ NUEVO: No setear isFullscreen aquí, el evento lo hará
      } else {
        await document.exitFullscreen();
        // ✅ NUEVO: No setear isFullscreen aquí, el evento lo hará
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
    }
  }

  setQuality(levelIndex: number) {
    if (!this.isBrowser) return;
    
    if (this.hls) {
      this.hls.currentLevel = levelIndex;
      const label = levelIndex === -1 ? 'Auto' : `${this.hls.levels[levelIndex]?.height}p`;
      this.currentQualityLabel.set(label);
      this.onQualityChange.emit(label);
    }
    
    if (this.dashPlayer) {
      this.dashPlayer.setQualityFor('video', levelIndex, true);
      const levels = this.availableLevels();
      const label = levelIndex === -1 ? 'Auto' : `${levels[levelIndex]?.height}p`;
      this.currentQualityLabel.set(label);
      this.onQualityChange.emit(label);
    }
  }

  resetAutoHideTimer() {
    if (!this.isBrowser) return;
    
    if (!this.isPlaying()) {
      this.showControls.set(true);
      return;
    }
    
    this.showControls.set(true);
    clearTimeout(this.autoHideTimer);
    this.autoHideTimer = setTimeout(() => {
      if (this.isPlaying() && !this.isLoading()) {
        this.showControls.set(false);
      }
    }, this.autoHideDelay());
  }

  // --- EVENTOS UI ---
  onMouseMove() {
    if (!this.isBrowser) return;
    this.resetAutoHideTimer();
  }
  
  onMouseLeave() {
    if (!this.isBrowser) return;
    clearTimeout(this.autoHideTimer);
    if (this.isPlaying()) {
      this.showControls.set(false);
    }
  }
  
  onSeekHover(event: MouseEvent) {
    if (!this.isBrowser) return;
    
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const percentage = (event.clientX - rect.left) / rect.width;
    const time = percentage * this.duration();
    this.hoverTime.set(Math.min(Math.max(0, time), this.duration()));
  }

  // --- UTILIDADES ---
  formatTime(seconds: number): string {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  // --- KEYBOARD ---
  @HostListener('document:keydown', ['$event'])
  public handleGlobalKeyboard(event: KeyboardEvent) {
    if (!this.isBrowser) return;
    
    if (document.activeElement?.tagName === 'INPUT' || 
        document.activeElement?.tagName === 'TEXTAREA') {
      return;
    }
    
    const video = this.videoElement?.nativeElement;
    if (!video) return;
    
    const keyActions: Record<string, () => void> = {
      'Space': () => {
        event.preventDefault();
        this.togglePlay();
      },
      'ArrowLeft': () => {
        event.preventDefault();
        this.seekTo(video.currentTime - 5);
      },
      'ArrowRight': () => {
        event.preventDefault();
        this.seekTo(video.currentTime + 5);
      },
      'ArrowUp': () => {
        event.preventDefault();
        this.setVolume(this.volume() + 0.1);
      },
      'ArrowDown': () => {
        event.preventDefault();
        this.setVolume(this.volume() - 0.1);
      },
      'KeyF': () => {
        event.preventDefault();
        this.toggleFullscreen();
      },
      'KeyM': () => {
        event.preventDefault();
        this.toggleMute();
      }
    };
    
    const action = keyActions[event.code];
    if (action) action();
  }
}