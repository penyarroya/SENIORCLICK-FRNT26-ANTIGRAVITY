// import { Component, Inject, PLATFORM_ID, OnInit } from '@angular/core';
// import { CommonModule, isPlatformBrowser } from '@angular/common';
// import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
// import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
// import { MatIconModule } from "@angular/material/icon";
// import { MatButtonModule } from '@angular/material/button';
// import { MatTooltipModule } from '@angular/material/tooltip';

// export interface ResourceDialogData {
//   id: number;
//   title: string;
//   type: 'pdf' | 'video' | 'image' | 'link' | 'audio';
//   url: string;
//   description?: string;
// }

// @Component({
//   selector: 'app-resource-dialog',
//   standalone: true,
//   imports: [
//     CommonModule,
//     MatIconModule,
//     MatButtonModule,
//     MatTooltipModule
//   ],
//   templateUrl: './resource-dialog.component.html',
//   styleUrls: ['./resource-dialog.component.scss']
// })
// export class ResourceDialogComponent implements OnInit {
//   isBrowser: boolean = false;
//   safeUrl: SafeResourceUrl | null = null;
//   isFullscreen: boolean = true;
  
//   constructor(
//     private dialogRef: MatDialogRef<ResourceDialogComponent>,
//     @Inject(MAT_DIALOG_DATA) public data: ResourceDialogData,
//     private sanitizer: DomSanitizer,
//     @Inject(PLATFORM_ID) private platformId: Object
//   ) {}
  
//   ngOnInit(): void {
//     this.isBrowser = isPlatformBrowser(this.platformId);
    
//     if (this.isBrowser) {
//       if (this.data.type === 'pdf') {
//         // Usar visor nativo con parámetros para mejor visualización
//         this.safeUrl = this.getOptimizedPdfUrl(this.data.url);
//       } else if (this.data.type === 'link') {
//         this.safeUrl = this.getSafeUrl(this.data.url);
//       }
//     }
//   }
  
//   // Versión mejorada para PDF nativo que se ajusta automáticamente
//   getOptimizedPdfUrl(url: string): SafeResourceUrl {
//     // view=FitH: Ajusta al ancho de la página automáticamente
//     // toolbar=1: Muestra la barra de herramientas
//     // navpanes=1: Muestra paneles de navegación
//     const optimizedUrl = `${url}#toolbar=1&navpanes=1&view=FitH`;
//     return this.sanitizer.bypassSecurityTrustResourceUrl(optimizedUrl);
//   }
  
//   close(): void {
//     this.dialogRef.close();
//   }
  
//   toggleFullscreen(): void {
//     this.isFullscreen = !this.isFullscreen;
    
//     // Recargar el PDF al cambiar de tamaño para asegurar el ajuste
//     if (this.isBrowser && this.data.type === 'pdf') {
//       setTimeout(() => {
//         this.safeUrl = this.getOptimizedPdfUrl(this.data.url);
//       }, 100);
//     }
//   }
  
//   openInNewWindow(): void {
//     if (this.isBrowser) {
//       window.open(this.data.url, '_blank', 'noopener,noreferrer');
//     }
//   }
  
//   getSafeUrl(url: string): SafeResourceUrl {
//     if (isPlatformBrowser(this.platformId)) {
//       return this.sanitizer.bypassSecurityTrustResourceUrl(url);
//     }
//     return this.sanitizer.bypassSecurityTrustResourceUrl('');
//   }
// }


import { Component, Inject, PLATFORM_ID, OnInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface ResourceDialogData {
  id: number;
  title: string;
  type: 'pdf' | 'video' | 'image' | 'link' | 'audio';
  url: string;
  description?: string;
}

@Component({
  selector: 'app-resource-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule
  ],
  templateUrl: './resource-dialog.component.html',
  styleUrls: ['./resource-dialog.component.scss']
})
export class ResourceDialogComponent implements OnInit {
  isBrowser: boolean = false;
  safeUrl: SafeResourceUrl | null = null;
  isFullscreen: boolean = true;
  isYouTube: boolean = false; // Variable para almacenar si es YouTube
  
  constructor(
    private dialogRef: MatDialogRef<ResourceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ResourceDialogData,
    private sanitizer: DomSanitizer,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}
  
  ngOnInit(): void {
    this.isBrowser = isPlatformBrowser(this.platformId);
    
    if (this.isBrowser) {
      // Detectar si es YouTube
      this.isYouTube = this.checkIfYouTube(this.data.url);
      
      // Si es YouTube, convertir a embed
      if (this.isYouTube) {
        this.data.type = 'video';
        this.safeUrl = this.getYouTubeEmbedUrl(this.data.url);
      }
      // Si es PDF
      else if (this.data.type === 'pdf') {
        this.safeUrl = this.getOptimizedPdfUrl(this.data.url);
      }
      // Si es video MP4 normal
      else if (this.data.type === 'video') {
        this.safeUrl = this.getSafeUrl(this.data.url);
      }
      // Si es link normal
      else if (this.data.type === 'link') {
        this.safeUrl = this.getSafeUrl(this.data.url);
      }
    }
  }
  
  // Método público para verificar si es YouTube (retorna boolean)
  checkIfYouTube(url: string): boolean {
    if (!url) return false;
    return url.includes('youtube.com') || url.includes('youtu.be');
  }
  
  // Convertir URL de YouTube a embed URL
  getYouTubeEmbedUrl(url: string): SafeResourceUrl {
    let videoId = '';
    
    // Limpiar la URL de parámetros adicionales
    const cleanUrl = url.split('?')[0];
    
    // Caso: youtu.be/ABCD123
    if (cleanUrl.includes('youtu.be')) {
      videoId = cleanUrl.split('/').pop() || '';
    } 
    // Caso: youtube.com/watch?v=ABCD123
    else if (cleanUrl.includes('youtube.com')) {
      const urlParams = new URLSearchParams(url.split('?')[1]);
      videoId = urlParams.get('v') || '';
    }
    
    // Retornar URL embed de YouTube
    const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  }
  
  getOptimizedPdfUrl(url: string): SafeResourceUrl {
    const optimizedUrl = `${url}#toolbar=1&navpanes=1&view=FitH`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(optimizedUrl);
  }
  
  close(): void {
    this.dialogRef.close();
  }
  
  toggleFullscreen(): void {
    this.isFullscreen = !this.isFullscreen;
    
    if (this.isBrowser && this.data.type === 'pdf') {
      setTimeout(() => {
        this.safeUrl = this.getOptimizedPdfUrl(this.data.url);
      }, 100);
    }
  }
  
  openInNewWindow(): void {
    if (this.isBrowser) {
      window.open(this.data.url, '_blank', 'noopener,noreferrer');
    }
  }
  
  getSafeUrl(url: string): SafeResourceUrl {
    if (isPlatformBrowser(this.platformId)) {
      return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl('');
  }
}