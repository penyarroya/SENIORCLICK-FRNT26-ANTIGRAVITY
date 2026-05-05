import { 
  Component, PLATFORM_ID, inject, OnInit, input, signal, effect, 
  makeStateKey, TransferState, 
  ChangeDetectionStrategy
} from '@angular/core';
import { isPlatformBrowser, isPlatformServer, CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { ActivatedRoute, Router, RouterModule } from '@angular/router'; 
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { take } from 'rxjs';
import { AppResource } from '../../../features/models/viewers/AppResource.models';
import { ResourceService } from '../../../features/services/maintinance/resources/resource.service';
import { StreamingPlayerComponent } from '../../../shared/components/video/streaming-player/streaming-player.component';
import { SafeHtmlPipe } from '../../../shared/pipes/safe-html.pipe';


@Component({
  selector: 'app-resources-viewer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, MatIconModule, MatButtonModule,
    MatDialogModule, 
    RouterModule, 
    SafeHtmlPipe, 
    MatProgressSpinnerModule, 
    StreamingPlayerComponent
  ],
  templateUrl: './resources-viewer.component.html',
  styleUrl: './resources-viewer.component.scss',
})
export class ResourcesViewerComponent implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly resourceService = inject(ResourceService);
  private readonly transferState = inject(TransferState);
  private readonly sanitizer = inject(DomSanitizer);
  
  public readonly data = inject(MAT_DIALOG_DATA, { optional: true });

  resourceInput = input<AppResource | null>(null, { alias: 'resource' });
  resource = signal<AppResource | null>(null);
  public isLoading = signal<boolean>(true);
  
  readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly isServer = isPlatformServer(this.platformId);

  constructor() {
    effect(() => {
      const inputVal = this.resourceInput();
      if (inputVal) {
        this.resource.set(inputVal);
        this.isLoading.set(false);
      }
    });
  }

  /** LÓGICA DE DETECCIÓN PARA EL HTML (Evita errores de Regex en template) **/

  isHls(url: string | undefined): boolean {
    return !!url && url.toLowerCase().includes('.m3u8');
  }

  isStaticVideo(url: string | undefined): boolean {
    if (!url) return false;
    const urlLower = url.toLowerCase();
    //return urlLower.endsWith('.mp4') || urlLower.endsWith('.webm') || urlLower.includes('.mp4?');

    return urlLower.endsWith('.mp4') || urlLower.endsWith('.webm') || 
       urlLower.endsWith('.mov') || urlLower.endsWith('.avi') ||
       urlLower.includes('.mp4?');
  }

  // getSafeUrl(url: string): SafeResourceUrl {
  //   return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  // }

  getSafeUrl(url: string | undefined): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url || '');
  }

  getRawUrl(url: string | undefined): string {
    return url || '';
  }

  ngOnInit(): void {
    if (this.data?.resource) {
      this.resource.set(this.data.resource);
      this.isLoading.set(false);
      return;
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.fetchResourceById(Number(id));
    } else {
      this.isLoading.set(false);
    }
  }

  private fetchResourceById(id: number): void {
    const RESOURCE_KEY = makeStateKey<AppResource>(`resource_data_${id}`);

    if (this.isBrowser && this.transferState.hasKey(RESOURCE_KEY)) {
      const savedData = this.transferState.get(RESOURCE_KEY, null);
      this.resource.set(savedData);
      this.transferState.remove(RESOURCE_KEY);
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.resourceService.findById(id)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.resource.set(res);
          if (this.isServer) this.transferState.set(RESOURCE_KEY, res);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('❌ Error:', err);
          this.resource.set(null);
          this.isLoading.set(false);
        }
      });
  }

  formatYoutubeUrl(url: string): string {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return url;
  }

  getIcon(type: string | undefined): string {
    if (!type) return 'attachment';
    const iconMap: Record<string, string> = { 
      'VIDEO': 'play_circle', 
      'IMAGE': 'image', 
      'LINK': 'language', 
      'PDF': 'picture_as_pdf',
      'TEXTO PLANO': 'description'
    };
    return iconMap[type.toUpperCase()] || 'attachment';
  }

  goBack(): void {
    if (!this.data) {
      this.router.navigate(['/maintenance/resources']);
    }
  }

  // Manejo de errores del reproductor streaming
  handleStreamingError(error: any): void {
    console.error('Error en el reproductor streaming:', error);
    // Opcional: podrías mostrar un snackbar o notificación
    // Si tienes un servicio de notificaciones, inyéctalo y úsalo aquí
  }

  // Detectar si es URL de YouTube (ya tienes formatYoutubeUrl, pero te falta este helper)
  isYoutubeUrl(url: string | undefined): boolean {
    if (!url) return false;
    return url.includes('youtube.com') || url.includes('youtu.be');
  }
}