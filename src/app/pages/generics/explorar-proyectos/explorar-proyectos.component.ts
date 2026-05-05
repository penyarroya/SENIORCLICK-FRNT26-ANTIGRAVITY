import { 
  Component, signal, computed, inject, OnInit, OnDestroy, 
  PLATFORM_ID, Renderer2, afterNextRender 
} from '@angular/core'; 
import { 
  CommonModule, isPlatformBrowser, Location, DOCUMENT 
} from '@angular/common'; 
import { Router } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog'; 

// Material Imports
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// Componentes, Servicios y Modelos
import { MatMenuModule } from '@angular/material/menu';
import { Enrollment } from '../../../features/models/mantinace/enrollments/enrollment.model';
import { PageContent } from '../../../features/models/mantinace/pages/page.models';
import { EnrollmentService } from '../../../features/services/maintinance/enrollments/enrollment.service';
import { ProjectService } from '../../../features/services/maintinance/projects/project.service';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ConfirmDialogData, ConfirmDialogComponent } from '../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

interface SpringPageResponse<T> {
  content: T[];
  totalElements: number;
}

@Component({
  selector: 'app-explorar-proyectos',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatChipsModule,
    MatProgressSpinnerModule, MatPaginatorModule, MatDialogModule,
    MatSnackBarModule, MatMenuModule
  ],
  templateUrl: './explorar-proyectos.component.html',
  styleUrls: ['./explorar-proyectos.component.scss']
})
export class ExplorarProyectosComponent implements OnInit, OnDestroy {
//  
  private readonly projectService = inject(ProjectService);
  private readonly enrollmentService = inject(EnrollmentService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog); 
  private readonly platformId = inject(PLATFORM_ID);
  private readonly location = inject(Location);
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);
  private readonly snackBar = inject(MatSnackBar);

  // --- Signals ---
  private readonly proyectosSignal = signal<PageContent[]>([]);
  readonly cargando = signal(false);
  readonly filtro = signal('');
  readonly totalElements = signal(0);
  readonly pageSize = signal(12);
  readonly currentPage = signal(0);

  // ========== FUNCIONES DE ORDENAMIENTO ==========

  /** Ordena un array por ID de menor a mayor */
  private ordenarPorId<T extends { id?: number }>(items: T[]): T[] {
    return [...items].sort((a, b) => {
      const idA = a.id ?? Infinity;
      const idB = b.id ?? Infinity;
      return idA - idB;
    });
  }

  /** Ordena proyectos por ID de menor a mayor */
  private ordenarProyectos(proyectos: PageContent[]): PageContent[] {
    return this.ordenarPorId(proyectos);
  }

  // --- Computed ---
  readonly proyectosFiltrados = computed(() => {
    const items = this.proyectosSignal();
    const itemsArray = Array.isArray(items) ? items : [];
    // 🔥 ORDENAR PROYECTOS POR ID DE MENOR A MAYOR
    return this.ordenarProyectos(itemsArray);
  });

  readonly opcionesProyectosActivos = computed(() => 
    this.proyectosFiltrados()
      .filter(p => p.activo)
      .map(p => ({ label: p.title, value: p.id }))
  );

  constructor() {
    // Protección SSR: El renderizado de estilos globales solo ocurre en el cliente
    afterNextRender(() => {
      this.renderer.addClass(this.document.body, 'page-generic-mode');
    });
  }

  ngOnInit(): void {
    // Solo cargamos datos si estamos en el navegador para evitar doble petición SSR/Client
    if (isPlatformBrowser(this.platformId)) {
      this.cargarDatos();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.renderer.removeClass(this.document.body, 'page-generic-mode');
    }
  }

  cargarDatos(): void {
    this.cargando.set(true);
    console.log('🔍 Cargando proyectos - Parámetros:', {
      filtro: this.filtro() || '(vacío)',
      pagina: this.currentPage(),
      tamano: this.pageSize()
    });

    // Envía string vacío si no hay filtro
    const filtroParam = this.filtro() || '';

    this.projectService.findByCriteria(
      filtroParam,
      this.currentPage(),
      this.pageSize()
    ).subscribe({
      next: (response: SpringPageResponse<PageContent>) => {
        console.log('📡 Respuesta del servidor:', response);
        let proyectos = response?.content ?? [];
        proyectos = this.ordenarProyectos(proyectos);
        console.log('✅ Proyectos a mostrar:', proyectos.length, proyectos);
        this.proyectosSignal.set(proyectos);
        this.totalElements.set(response?.totalElements ?? 0);
        this.cargando.set(false);
      },
      error: (err: any) => {
        console.error('❌ Error cargando proyectos:', err);
        this.cargando.set(false);
        this.snackBar.open('Error al cargar proyectos: ' + (err.message || 'Error desconocido'), 'Cerrar', { duration: 5000 });
      }
    });
  }

  // ==========================================
  // FLUJO DE ACCESO: REACTIVA INSCRIPCIONES INACTIVAS
  // ==========================================
  
  gestionarAcceso(proyecto: PageContent): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const userId = this.authService.getUserId();
    if (userId === null) { 
      this.router.navigate(['/login']); 
      return; 
    }
    
    this.cargando.set(true);

    // 🔥 CORREGIDO: NO incluir filtro de 'activo' para traer TODAS las inscripciones (activas e inactivas)
    // Esto asegura que podamos detectar inscripciones inactivas para reactivarlas
    this.enrollmentService.search({ userId, projectId: proyecto.id }).subscribe({
      next: (res: any) => {
        this.cargando.set(false);
        
        // Buscar la inscripción existente (activa o inactiva)
        // Usamos find en lugar de filter para obtener la primera coincidencia
        const inscripcionExistente = res.content?.find((e: any) => e.userId === userId && e.projectId === proyecto.id);
        
        if (inscripcionExistente) {
          // Si la inscripción existe pero está inactiva, la reactivamos
          if (!inscripcionExistente.activo) {
            this.reactivarInscripcion(inscripcionExistente, proyecto);
          } else {
            // Si está activa, accede directamente
            this.verDetalle(proyecto);
          }
        } else {
          // No existe ninguna inscripción, crear una nueva
          this.abrirDialogoInscripcion(userId, proyecto);
        }
      },
      error: () => {
        this.cargando.set(false);
        this.snackBar.open('Error al verificar acceso.', 'Cerrar', { duration: 3000 });
      }
    });
  }

  private reactivarInscripcion(inscripcionExistente: Enrollment, proyecto: PageContent): void {
    const dialogData: ConfirmDialogData = {
      title: 'Reactivar inscripción',
      message: `Ya habías comenzado el proyecto "${proyecto.title}" anteriormente.\n\n` +
               `Progreso guardado: ${inscripcionExistente.progressPercentage}%\n` +
               `Rol: ${this.getRoleLabel(inscripcionExistente.roleInCourse)}\n\n` +
               `¿Deseas reactivar tu inscripción y continuar desde donde lo dejaste?`,
      icon: 'restore',
      confirmText: 'SÍ, REACTIVAR',
      cancelText: 'CANCELAR',
      color: 'primary',
      type: 'primary'
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: dialogData
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        this.procederReactivacion(inscripcionExistente, proyecto);
      }
    });
  }

  private procederReactivacion(inscripcionExistente: Enrollment, proyecto: PageContent): void {
    if (!inscripcionExistente.id) {
      this.snackBar.open('ID de inscripción no encontrado', 'Cerrar', { duration: 3000 });
      return;
    }

    this.cargando.set(true);
    
    // 🔥 Enviamos la inscripción completa para asegurar que se actualice correctamente
    const inscripcionActualizada: Enrollment = {
      ...inscripcionExistente,  // Mantener todos los datos existentes
      activo: true              // Solo cambiar activo a true
    };
    
    this.enrollmentService.update(inscripcionExistente.id, inscripcionActualizada).subscribe({
      next: (response) => {
        this.cargando.set(false);
        console.log('Inscripción reactivada:', response);
        this.snackBar.open('¡Inscripción reactivada con éxito!', 'Ok', { duration: 2000 });
        this.verDetalle(proyecto);
      },
      error: (error) => {
        this.cargando.set(false);
        console.error('Error al reactivar:', error);
        
        let mensajeError = 'No se pudo reactivar la inscripción.';
        if (error.status === 404) {
          mensajeError = 'Inscripción no encontrada.';
        } else if (error.status === 400) {
          mensajeError = 'Datos inválidos para reactivar.';
        } else if (error.status === 409) {
          mensajeError = 'Ya existe una inscripción activa.';
        }
        
        this.snackBar.open(mensajeError, 'Cerrar', { duration: 3000 });
      }
    });
  }

  private abrirDialogoInscripcion(userId: number, proyecto: PageContent): void {
    const dialogData: ConfirmDialogData = {
      title: 'Inscripción requerida',
      message: `Para acceder a "${proyecto.title}" debes inscribirte. ¿Deseas realizar el alta automática ahora?`,
      icon: 'assignment_ind',
      confirmText: 'SÍ, INSCRIBIRME',
      cancelText: 'CANCELAR',
      color: 'primary',
      type: 'primary'
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: dialogData
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        this.procederInscripcionNueva(userId, proyecto);
      }
    });
  }

  private procederInscripcionNueva(userId: number, proyecto: PageContent): void {
    if (proyecto.id === undefined) return;

    const nueva: Enrollment = { 
      userId, 
      projectId: proyecto.id, 
      roleInCourse: 'LEARNER', 
      activo: true, 
      progressPercentage: 0 
    };

    this.cargando.set(true);
    this.enrollmentService.save(nueva).subscribe({
      next: () => {
        this.cargando.set(false);
        this.snackBar.open('¡Inscripción realizada con éxito!', 'Ok', { duration: 2000 });
        this.verDetalle(proyecto);
      },
      error: (error) => {
        this.cargando.set(false);
        console.error('Error al crear inscripción:', error);
        this.snackBar.open('No se pudo realizar la inscripción.', 'Cerrar', { duration: 3000 });
      }
    });
  }

  // --- Utilidades ---

  verDetalle(item: PageContent): void {
    this.router.navigate(['/aprender', item.id]);
  }

  actualizarFiltro(event: Event): void {
    this.filtro.set((event.target as HTMLInputElement).value);
    this.currentPage.set(0);
    this.cargarDatos();
  }

  cambiarPagina(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.cargarDatos();
  }

  getIconByFormat(format: string): string {
    const icons: Record<string, string> = { 
      'MARKDOWN': 'article', 'HTML': 'code', 'PLAIN_TEXT': 'notes' 
    };
    return icons[format] ?? 'help_outline';
  }

  private getRoleLabel(role?: string): string {
    switch(role) {
      case 'LEARNER': return 'ESTUDIANTE';
      case 'MENTOR': return 'MENTOR';
      case 'COLLABORATOR': return 'COLABORADOR';
      default: return 'ESTUDIANTE';
    }
  }

  volver(): void {
    if (isPlatformBrowser(this.platformId)) this.location.back();
  }
}