import { Component, signal, inject, OnInit, PLATFORM_ID, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser, Location } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';

// Servicios
import { MatTooltipModule } from '@angular/material/tooltip';
import { ResourceDTO } from '../../../features/models/mantinace/resources/resources.model';
import { PageService } from '../../../features/services/maintinance/pages/page.service';
import { ResourceService } from '../../../features/services/maintinance/resources/resource.service';

interface PageDTO {
  id: number;
  title: string;
  activo?: boolean;
}

@Component({
  selector: 'app-mis-recursos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTooltipModule
  ],
  templateUrl: './mis-recursos.component.html',
  styleUrls: ['./mis-recursos.component.scss']
})
export class MisRecursosComponent implements OnInit {
  private readonly resourceService = inject(ResourceService);
  private readonly pageService = inject(PageService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly platformId = inject(PLATFORM_ID);

  // Signals
  readonly recursos = signal<ResourceDTO[]>([]);
  readonly todasLasPaginas = signal<PageDTO[]>([]);
  readonly cargando = signal(false);
  readonly filtro = signal('');
  readonly filtroPaginaId = signal<number>(0);
  readonly filtroTipo = signal('');
  
  // Paginación
  readonly currentPage = signal<number>(0);
  readonly pageSize = signal<number>(8);
  // Variable para el texto del buscador
  searchText: string = '';

  // Verificar si hay filtros activos
  readonly hayFiltrosActivos = computed(() => {
    return this.filtro() !== '' || this.filtroPaginaId() !== 0 || this.filtroTipo() !== '';
  });

  // Recursos filtrados
  readonly recursosFiltrados = computed(() => {
    let lista = this.recursos();
    
    // Filtrar por texto
    const term = this.filtro().toLowerCase().trim();
    if (term) {
      lista = lista.filter(resource => 
        resource.title?.toLowerCase().includes(term) || 
        resource.type?.toLowerCase().includes(term) ||
        resource.description?.toLowerCase().includes(term)
      );
    }
    
    // Filtrar por página
    const paginaId = this.filtroPaginaId();
    if (paginaId !== 0) {
      lista = lista.filter(resource => resource.pageId === paginaId);
    }
    
    // Filtrar por tipo
    const tipo = this.filtroTipo();
    if (tipo) {
      lista = lista.filter(resource => resource.type?.toUpperCase() === tipo);
    }
    
    return lista;
  });

  // Recursos paginados
  readonly recursosPaginados = computed(() => {
    const start = this.currentPage() * this.pageSize();
    const end = start + this.pageSize();
    const filtrados = this.recursosFiltrados();
    return filtrados.slice(start, end);
  });

  // Total de elementos (computado automáticamente)
  readonly totalElements = computed(() => {
    return this.recursosFiltrados().length;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarTodasLasPaginas();
      this.cargarRecursos();
    }
  }

  // Cargar todas las páginas
  cargarTodasLasPaginas(): void {
    console.log('🔄 Cargando páginas...');
    
    this.pageService.findAll(0, 1000).subscribe({
      next: (res: any) => {
        console.log('📦 Respuesta completa del servidor:', res);
        
        const paginasData = res.content || res.data || res || [];
        console.log('📄 Páginas sin filtrar:', paginasData);
        console.log('📊 Cantidad de páginas sin filtrar:', paginasData.length);
        
        const paginasActivas = paginasData.filter((p: PageDTO) => p.activo !== false);
        console.log('✅ Páginas activas:', paginasActivas);
        console.log('📊 Cantidad de páginas activas:', paginasActivas.length);
        
        console.log('📚 Títulos de páginas:', paginasActivas.map((p: PageDTO) => ({ id: p.id, title: p.title })));
        
        this.todasLasPaginas.set(paginasActivas);
      },
      error: (error) => {
        console.error('❌ Error cargando páginas:', error);
        this.todasLasPaginas.set([]);
      }
    });
  }

  // Cargar recursos
  cargarRecursos(): void {
    this.cargando.set(true);
    
    this.resourceService.findAll(0, 1000).subscribe({
      next: (res: any) => {
        const recursosData = res.content || res.data || res || [];
        this.recursos.set(recursosData);
        this.currentPage.set(0);
        this.cargando.set(false);
        console.log('Recursos cargados:', recursosData);
      },
      error: (error) => {
        console.error('Error cargando recursos:', error);
        this.recursos.set([]);
        this.cargando.set(false);
      }
    });
  }

  actualizarFiltro(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.filtro.set(valor);
    this.currentPage.set(0);
  }

  aplicarFiltroPagina(): void {
    this.currentPage.set(0);
  }

  limpiarFiltroPagina(): void {
    this.filtroPaginaId.set(0);
    this.currentPage.set(0);
  }

  limpiarFiltros(): void {
    this.filtro.set('');
    this.filtroPaginaId.set(0);
    this.filtroTipo.set('');
    this.currentPage.set(0);
  }

  cambiarPagina(event: any): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  verDetalle(resource: ResourceDTO): void {
    if (resource.id) {
      this.router.navigate(['/recursos/ver', resource.id]);
    }
  }

  volver(): void {
    this.location.back();
  }

  getNombrePagina(pageId: number): string {
    const pagina = this.todasLasPaginas().find(p => p.id === pageId);
    return pagina ? pagina.title : `Página #${pageId}`;
  }

  getIconByType(type: string | undefined): string {
    const typeUpper = type?.toUpperCase() || 'OTRO';
    const icons: Record<string, string> = {
      'PDF': 'picture_as_pdf',
      'VIDEO': 'smart_display',
      'AUDIO': 'audiotrack',
      'DOCUMENTO': 'description',
      'PRESENTACION': 'slideshow',
      'IMAGEN': 'image',
      'ENLACE': 'link',
      'OTRO': 'folder'
    };
    return icons[typeUpper] || 'insert_drive_file';
  }

  getTypeLabel(type: string | undefined): string {
    const typeUpper = type?.toUpperCase() || 'OTRO';
    const labels: Record<string, string> = {
      'PDF': 'PDF',
      'VIDEO': 'Video',
      'AUDIO': 'Audio',
      'DOCUMENTO': 'Documento',
      'PRESENTACION': 'Presentación',
      'IMAGEN': 'Imagen',
      'ENLACE': 'Enlace',
      'OTRO': 'Recurso'
    };
    return labels[typeUpper] || type || 'Recurso';
  }

  getImagenRecurso(resource: ResourceDTO): string {
    if (resource.url) return resource.url;
    
    const typeUpper = resource.type?.toUpperCase() || 'OTRO';
    const images: Record<string, string> = {
      'PDF': 'https://picsum.photos/seed/pdf/400/225',
      'VIDEO': 'https://picsum.photos/seed/video/400/225',
      'AUDIO': 'https://picsum.photos/seed/audio/400/225',
      'DOCUMENTO': 'https://picsum.photos/seed/doc/400/225',
      'PRESENTACION': 'https://picsum.photos/seed/slide/400/225',
      'IMAGEN': 'https://picsum.photos/seed/image/400/225'
    };
    return images[typeUpper] || `https://picsum.photos/seed/${resource.id}/400/225`;
  }

  // Método para limpiar el buscador
  limpiarBuscador(): void {
    this.filtro.set('');
    this.currentPage.set(0);
  }
}