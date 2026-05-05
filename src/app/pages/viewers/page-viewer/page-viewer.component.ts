import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageViewerData } from '../../../features/models/viewers/PageViewerData.models';
import { PageService } from '../../../features/services/maintinance/pages/page.service';

// Servicios

@Component({
  selector: 'app-page-viewer',
  standalone: true,
  imports: [
    CommonModule, 
    MatButtonModule, 
    MatIconModule, 
    MatCardModule, 
    MatProgressSpinnerModule
  ],
  templateUrl: './page-viewer.component.html',
  styleUrl: './page-viewer.component.scss'
})
export class PageViewerComponent implements OnInit {  // UNO
//
  // 👇 AÑADE ESTOS INPUTS
  @Input() pageData?: PageViewerData;
  @Input() pageId?: number;
  @Input() showBackButton: boolean = true;
  
  // 👇 AÑADE ESTE OUTPUT (opcional, para notificar cierre)
  @Output() pageClosed = new EventEmitter<void>();    

  // Inyecciones de dependencia
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pageService = inject(PageService);
  private readonly sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);
  private readonly platformId = inject(PLATFORM_ID);

  // Propiedades reactivas
  public safeContent: SafeHtml = '';
  public title: string = '';
  public isLoading: boolean = true;

  ngOnInit(): void {
    // 1. Obtenemos el ID de la ruta
    const id = this.route.snapshot.paramMap.get('id');

    // 2. Verificamos que estamos en el Navegador para evitar errores 401 en SSR
    if (isPlatformBrowser(this.platformId)) {
      if (id) {
        this.loadPageData(Number(id));
      } else {
        console.warn('⚠️ No se proporcionó un ID válido en la URL.');
        this.goBack();
      }
    }
  }

  private loadPageData(id: number): void {
    this.isLoading = true;

    this.pageService.findById(id).subscribe({
      next: (page) => {
        console.log('📄 Datos recibidos:', page);
        this.title = page.title;
        this.safeContent = this.sanitizer.bypassSecurityTrustHtml(page.content);
        
        // 🚩 IMPORTANTE: Cambiamos el estado y forzamos a Angular a mirar
        this.isLoading = false;
        
        if (isPlatformBrowser(this.platformId)) {
          this.cdr.detectChanges(); // 👈 Esto obliga a quitar el spinner
        }
      },
      error: (err) => {
        console.error('❌ Error:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/maintenance/pages']);
  }
}






// import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef, EventEmitter, Input, Output } from '@angular/core';
// import { CommonModule, isPlatformBrowser } from '@angular/common';
// import { ActivatedRoute, Router } from '@angular/router';
// import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// // Angular Material
// import { MatButtonModule } from '@angular/material/button';
// import { MatIconModule } from '@angular/material/icon';
// import { MatCardModule } from '@angular/material/card';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// // Servicios
// import { PageService } from '../../../services/maintinance/pages/page.service';
// import { PageViewerData } from '../../../models/viewers/PageViewerData.models';
// import { AppResource } from '../../../models/viewers/AppResource.models';  // 👈 NUEVO: Importar AppResource

// @Component({
//   selector: 'app-page-viewer',
//   standalone: true,
//   imports: [
//     CommonModule, 
//     MatButtonModule, 
//     MatIconModule, 
//     MatCardModule, 
//     MatProgressSpinnerModule
//   ],
//   templateUrl: './page-viewer.component.html',
//   styleUrl: './page-viewer.component.scss'
// })
// export class PageViewerComponent implements OnInit {

//   // INPUTS EXISTENTES (NO CAMBIAN)
//   @Input() pageData?: PageViewerData;
//   @Input() pageId?: number;
//   @Input() showBackButton: boolean = true;
  
//   // 👈 NUEVO INPUT: Para recibir recursos desde el padre
//   @Input() resources: AppResource[] = [];
  
//   // OUTPUT EXISTENTE
//   @Output() pageClosed = new EventEmitter<void>();
  
//   // 👈 NUEVO OUTPUT: Para emitir cuando se abre un recurso
//   @Output() openResource = new EventEmitter<AppResource>();

//   // Inyecciones de dependencia (NO CAMBIAN)
//   private readonly route = inject(ActivatedRoute);
//   private readonly router = inject(Router);
//   private readonly pageService = inject(PageService);
//   private readonly sanitizer = inject(DomSanitizer);
//   private cdr = inject(ChangeDetectorRef);
//   private readonly platformId = inject(PLATFORM_ID);

//   // Propiedades reactivas (NO CAMBIAN)
//   public safeContent: SafeHtml = '';
//   public title: string = '';
//   public isLoading: boolean = true;

//   ngOnInit(): void {
//     // 👉 MEJORA: Priorizar pageData si existe (NO ROMPE LO EXISTENTE)
//     if (this.pageData) {
//       this.usePageData(this.pageData);
//     } 
//     else {
//       // TU CÓDIGO ORIGINAL - SIN CAMBIOS
//       const id = this.route.snapshot.paramMap.get('id');

//       if (isPlatformBrowser(this.platformId)) {
//         if (id) {
//           this.loadPageData(Number(id));
//         } else {
//           console.warn('⚠️ No se proporcionó un ID válido en la URL.');
//           this.goBack();
//         }
//       }
//     }
//   }

//   // TU MÉTODO EXISTENTE - SIN CAMBIOS
//   private loadPageData(id: number): void {
//     this.isLoading = true;

//     this.pageService.findById(id).subscribe({
//       next: (page) => {
//         console.log('📄 Datos recibidos:', page);
//         this.title = page.title;
//         this.safeContent = this.sanitizer.bypassSecurityTrustHtml(page.content);
        
//         this.isLoading = false;
        
//         if (isPlatformBrowser(this.platformId)) {
//           this.cdr.detectChanges();
//         }
//       },
//       error: (err) => {
//         console.error('❌ Error:', err);
//         this.isLoading = false;
//         this.cdr.detectChanges();
//       }
//     });
//   }

//   // 👈 NUEVO MÉTODO: Para usar datos directos (NO AFECTA EL EXISTENTE)
//   private usePageData(page: PageViewerData): void {
//     this.isLoading = false;
//     this.title = page.title;
//     this.safeContent = this.sanitizer.bypassSecurityTrustHtml(page.content);
    
//     if (isPlatformBrowser(this.platformId)) {
//       this.cdr.detectChanges();
//     }
//   }

//   // TU MÉTODO EXISTENTE - MODIFICADO para respetar showBackButton
//   goBack(): void {
//     if (this.showBackButton) {
//       if (this.pageClosed.observers.length > 0) {
//         this.pageClosed.emit();
//       } else {
//         this.router.navigate(['/maintenance/pages']);
//       }
//     }
//   }

//   // 👈 NUEVOS MÉTODOS PARA RECURSOS (NO AFECTAN NADA EXISTENTE)
  
//   abrirRecurso(recurso: AppResource): void {
//     this.openResource.emit(recurso);
//   }

//   getResourceIcon(type?: string): string {
//     const icons: Record<string, string> = {
//       'VIDEO': 'smart_display',
//       'PDF': 'picture_as_pdf',
//       'IMAGE': 'image',
//       'LINK': 'link',
//       'TEXTO PLANO': 'description'
//     };
//     return icons[type?.toUpperCase() || ''] || 'attach_file';
//   }

//   getResourceTypeLabel(type?: string): string {
//     const labels: Record<string, string> = {
//       'VIDEO': 'Video',
//       'PDF': 'Documento PDF',
//       'IMAGE': 'Imagen',
//       'LINK': 'Enlace web',
//       'TEXTO PLANO': 'Texto'
//     };
//     return labels[type?.toUpperCase() || ''] || 'Recurso';
//   }
// }