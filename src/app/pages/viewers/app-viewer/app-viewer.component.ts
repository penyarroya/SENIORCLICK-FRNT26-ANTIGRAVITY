import { 
  Component, PLATFORM_ID, inject, OnInit, signal, 
  makeStateKey, TransferState, ViewChild, ElementRef, HostListener, OnDestroy,
  Input
} from '@angular/core';
import { isPlatformBrowser, CommonModule, Location } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { ActivatedRoute, Router } from '@angular/router'; 
import { take } from 'rxjs';
import { AppResource } from '../../../features/models/viewers/AppResource.models';
import { ResourceService } from '../../../features/services/maintinance/resources/resource.service';
import { StreamingPlayerComponent } from '../../../shared/components/video/streaming-player/streaming-player.component';
import { SafeHtmlPipe } from '../../../shared/pipes/safe-html.pipe';


@Component({
  selector: 'app-resource-viewer-professional',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    SafeHtmlPipe,
    StreamingPlayerComponent
  ],
  templateUrl: './app-viewer.component.html',
  styleUrls: ['./app-viewer.component.scss']
})
export class ResourceViewerProfessionalComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly resourceService = inject(ResourceService);
  private readonly transferState = inject(TransferState);

  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;
  @ViewChild('pdfFrame') pdfFrame!: ElementRef<HTMLIFrameElement>;
  //
  // 👇 AÑADE ESTE INPUT
  @Input() resourceData?: AppResource | null;
  // 👇 AÑADE ESTE INPUT (opcional, para controlar si muestra botón de volver)
  @Input() showBackButton: boolean = true;

  resource = signal<AppResource | null>(null);
  isLoading = signal(true);
  isBrowser = isPlatformBrowser(this.platformId);

  // UI States
  isScrolled = signal(false);
  isFullscreen = signal(false);
  
  // Video states
  isPlaying = signal(false);
  isBuffering = signal(false);
  controlsVisible = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  volume = signal(1);
  isMuted = signal(false);
  qualities = signal<string[]>([]);
  currentQuality = signal('Auto');
  currentSource = signal('');

  // PDF states
  currentPage = signal(1);
  totalPages = signal(1);
  zoomLevel = signal(100);

  // Visor PDF
  page = signal(1);
  zoom = signal(1.0);

  // Image states
  imageZoom = signal(1);
  isImageZoomed = signal(false);

  // Text states
  textSize = signal(16);
  isDarkMode = signal(false);

  private videoElement: HTMLVideoElement | null = null;
  private hideControlsTimer: any;

  

  ngOnInit(): void {
    if (this.isBrowser) {
      const id = this.route.snapshot.paramMap.get('id');
      
      if (id && id !== ':id' && !isNaN(Number(id))) {
        this.fetchResourceById(Number(id));
      } else {
        console.warn('ID no válido, intentando cargar recurso por defecto');
        this.fetchResourceById(1);
      }
    } else {
      this.isLoading.set(false);
    }
  }

  ngOnDestroy(): void {
    if (this.videoElement) {
      this.videoElement.pause();
      this.videoElement.src = '';
      this.videoElement.load();
    }
    if (this.hideControlsTimer) {
      clearTimeout(this.hideControlsTimer);
    }
  }

  ngAfterViewInit() {
    if (this.isBrowser && this.videoPlayer) {
      this.videoElement = this.videoPlayer.nativeElement;
      this.setupVideoListeners();
    }
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (this.isBrowser) {
      this.isScrolled.set(window.scrollY > 50);
    }
  }

  // Control de visibilidad de controles
  showControls(): void {
    this.controlsVisible.set(true);
    this.startHideControlsTimer();
  }

  startHideControlsTimer(): void {
    if (this.hideControlsTimer) {
      clearTimeout(this.hideControlsTimer);
    }
    
    this.hideControlsTimer = setTimeout(() => {
      if (this.isPlaying()) {
        this.controlsVisible.set(false);
      }
    }, 3000);
  }

  hideControls(): void {
    if (this.hideControlsTimer) {
      clearTimeout(this.hideControlsTimer);
    }
    this.controlsVisible.set(false);
  }

  private setupVideoListeners() {
    if (!this.videoElement) return;

    // Reproducción
    this.videoElement.addEventListener('play', () => {
      this.isPlaying.set(true);
      this.isBuffering.set(false);
      this.startHideControlsTimer();
    });
    
    this.videoElement.addEventListener('pause', () => {
      this.isPlaying.set(false);
      this.showControls();
    });
    
    // Progreso
    this.videoElement.addEventListener('timeupdate', () => {
      if (this.videoElement) {
        this.currentTime.set(this.videoElement.currentTime);
      }
    });
    
    this.videoElement.addEventListener('loadedmetadata', () => {
      if (this.videoElement) {
        this.duration.set(this.videoElement.duration);
        this.volume.set(this.videoElement.volume);
        this.isMuted.set(this.videoElement.muted);
      }
    });
    
    // Buffering (carga)
    this.videoElement.addEventListener('waiting', () => {
      this.isBuffering.set(true);
    });
    
    this.videoElement.addEventListener('canplay', () => {
      this.isBuffering.set(false);
    });
    
    // Volumen
    this.videoElement.addEventListener('volumechange', () => {
      if (this.videoElement) {
        this.volume.set(this.videoElement.volume);
        this.isMuted.set(this.videoElement.muted);
      }
    });
    
    // Eventos de mouse para controles
    this.videoElement.addEventListener('mouseenter', () => this.showControls());
    this.videoElement.addEventListener('mouseleave', () => this.startHideControlsTimer());
  }

  private fetchResourceById(id: number): void {
    const RESOURCE_KEY = makeStateKey<AppResource>(`resource_data_${id}`);

    if (this.transferState.hasKey(RESOURCE_KEY)) {
      const savedData = this.transferState.get(RESOURCE_KEY, null);
      this.resource.set(savedData);
      this.currentSource.set(savedData?.url || '');
      this.transferState.remove(RESOURCE_KEY);
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.resourceService.findById(id).pipe(take(1)).subscribe({
      next: (res) => {
        this.resource.set(res);
        this.currentSource.set(res.url || '');
        this.isLoading.set(false);
        if (res.type?.toUpperCase() === 'VIDEO') {
          this.detectQualities(res.url || '');
        }
      },
      error: (err) => {
        console.error('Error en API findById:', err);
        this.resource.set(null);
        this.isLoading.set(false);
      }
    });
  }

  // Video controls
  togglePlay() {
    if (!this.videoElement) return;
    if (this.isPlaying()) {
      this.videoElement.pause();
    } else {
      this.videoElement.play().catch(err => console.error('Error al reproducir:', err));
    }
  }

  seekVideo(event: Event) {
    const input = event.target as HTMLInputElement;
    if (this.videoElement) {
      this.videoElement.currentTime = parseFloat(input.value);
    }
  }

  toggleMute() {
    if (!this.videoElement) return;
    this.videoElement.muted = !this.videoElement.muted;
    this.isMuted.set(this.videoElement.muted);
    if (!this.videoElement.muted && this.videoElement.volume === 0) {
      this.videoElement.volume = 0.5;
      this.volume.set(0.5);
    }
  }

  changeVolume(event: Event) {
    const input = event.target as HTMLInputElement;
    if (this.videoElement) {
      const newVolume = parseFloat(input.value);
      this.videoElement.volume = newVolume;
      this.volume.set(newVolume);
      
      if (newVolume === 0) {
        this.videoElement.muted = true;
        this.isMuted.set(true);
      } else if (newVolume > 0 && this.videoElement.muted) {
        this.videoElement.muted = false;
        this.isMuted.set(false);
      }
    }
  }

  changeQuality(quality: string) {
    this.currentQuality.set(quality);
  }

  onVideoLoaded() {
    if (this.videoElement && this.videoElement.duration) {
      this.duration.set(this.videoElement.duration);
      // Intento de autoplay silenciado
      this.videoElement.muted = true;
      this.videoElement.play().then(() => {
        if (this.videoElement) {
          this.videoElement.muted = false;
        }
      }).catch(() => {
        this.showControls();
      });
    }
  }

  onVideoError(event: Event) {
    const video = event.target as HTMLVideoElement;
    console.error('Error en video:', video.error);
    
    let message = 'Error al reproducir el video. ';
    if (video.error) {
      switch (video.error.code) {
        case 1:
          message += 'La reproducción fue cancelada.';
          break;
        case 2:
          message += 'Error de red al cargar el video.';
          break;
        case 3:
          message += 'Error al decodificar el video.';
          break;
        case 4:
          message += 'Formato de video no soportado.';
          break;
      }
    }
    console.error(message);
  }

  // PDF controls
  zoomIn() {
    this.zoomLevel.set(Math.min(this.zoomLevel() + 25, 300));
    this.applyZoom();
  }

  zoomOut() {
    this.zoomLevel.set(Math.max(this.zoomLevel() - 25, 50));
    this.applyZoom();
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
      this.scrollToPage();
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
      this.scrollToPage();
    }
  }

  onPdfLoad() {
    this.totalPages.set(1);
  }
  
  private applyZoom() {
    if (!this.isBrowser) return;
    const viewer = document.querySelector('.pdf-viewer') as HTMLElement;
    if (viewer) {
      viewer.style.transform = `scale(${this.zoomLevel() / 100})`;
    }
  }

  private scrollToPage() {
    // Implementar scroll a página específica
  }

  // Image controls
  zoomImage(delta: number) {
    const newZoom = Math.max(0.5, Math.min(3, this.imageZoom() + delta));
    this.imageZoom.set(newZoom);
  }

  resetImageZoom() {
    this.imageZoom.set(1);
    this.isImageZoomed.set(false);
  }

  toggleImageZoom() {
    this.isImageZoomed.set(!this.isImageZoomed());
  }

  // Text controls
  changeTextSize(delta: number) {
    const newSize = Math.max(12, Math.min(32, this.textSize() + delta));
    this.textSize.set(newSize);
    this.applyTextSize();
  }

  toggleDarkMode() {
    this.isDarkMode.set(!this.isDarkMode());
    this.applyTextSize();
  }

  private applyTextSize() {
    if (!this.isBrowser) return;
    const textContent = document.querySelector('.text-content') as HTMLElement;
    if (textContent) {
      textContent.style.fontSize = `${this.textSize()}px`;
      if (this.isDarkMode()) {
        textContent.classList.add('dark-mode');
      } else {
        textContent.classList.remove('dark-mode');
      }
    }
  }

  // Fullscreen
  toggleFullscreen() {
    if (!this.isBrowser) return;
    
    const elem = document.documentElement;
    if (!this.isFullscreen()) {
      elem.requestFullscreen();
      this.isFullscreen.set(true);
    } else {
      document.exitFullscreen();
      this.isFullscreen.set(false);
    }
  }

  // Utility methods
  getIcon(type: string | undefined): string {
    if (!type) return 'insert_drive_file';
    const iconMap: Record<string, string> = {
      'VIDEO': 'play_circle',
      'IMAGE': 'image',
      'LINK': 'language',
      'PDF': 'picture_as_pdf',
      'TEXTO PLANO': 'description'
    };
    return iconMap[type.toUpperCase()] || 'insert_drive_file';
  }

  getTypeLabel(type: string | undefined): string {
    if (!type) return 'Recurso';
    const labels: Record<string, string> = {
      'VIDEO': 'Video',
      'IMAGE': 'Imagen',
      'LINK': 'Enlace web',
      'PDF': 'Documento PDF',
      'TEXTO PLANO': 'Texto'
    };
    return labels[type.toUpperCase()] || 'Recurso';
  }

  formatTime(seconds: number): string {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  isHls(url: string | undefined): boolean {
    if (!url) return false;
    return url.toLowerCase().includes('.m3u8');
  }

  isStaticVideo(url: string | undefined): boolean {
    if (!url) return false;
    const extensions = ['.mp4', '.webm', '.mov', '.avi'];
    return extensions.some(ext => url.toLowerCase().includes(ext));
  }

  isYoutubeUrl(url: string | undefined): boolean {
    if (!url) return false;
    return url.includes('youtube.com') || url.includes('youtu.be');
  }

  // En tu componente .ts
  // Método para identificar tipos multimedia que deben ocupar toda la pantalla
  isMediaType(type: string | undefined): boolean {
    if (!type) return false;
    const mediaTypes = ['VIDEO', 'PDF', 'IMAGE'];
    return mediaTypes.includes(type.toUpperCase());
  }

  formatYoutubeUrl(url: string | undefined): string {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2] && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return url;
  }

  private detectQualities(url: string) {
    this.qualities.set(['Auto', '1080p', '720p', '480p']);
  }

  handleStreamingError(error: any) {
    console.error('Streaming error:', error);
  }

  goBack(): void {
    this.location.back();
  }
}