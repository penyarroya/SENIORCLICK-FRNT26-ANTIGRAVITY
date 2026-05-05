import { Component, signal, inject, OnInit, PLATFORM_ID, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser, Location } from '@angular/common';
import { Router } from '@angular/router';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/services/auth.service';
import { Enrollment } from '../../../features/models/mantinace/enrollments/enrollment.model';
import { EnrollmentService } from '../../../features/services/maintinance/enrollments/enrollment.service';
import { ConfirmDialogData, ConfirmDialogComponent } from '../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios y Modelos

// Definimos una interfaz local que extiende la original para añadir el campo que falta
interface EnrollmentWithDate extends Enrollment {
  fechaInscripcion?: Date | string;
}

@Component({
  selector: 'app-mis-inscripciones',
  standalone: true,
  imports: [
    CommonModule, 
    MatCardModule, 
    MatButtonModule, 
    MatIconModule, 
    MatProgressBarModule, 
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatDialogModule,
    MatTooltipModule,
    MatSnackBarModule
  ],
  templateUrl: './mis-inscripciones.component.html',
  styleUrls: ['./mis-inscripciones.component.scss']
})
export class MisInscripcionesComponent implements OnInit {
  private readonly enrollmentService = inject(EnrollmentService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  // Usamos la interfaz extendida aquí
  readonly inscripciones = signal<EnrollmentWithDate[]>([]);
  readonly cargando = signal(false);
  readonly filtro = signal('');
  readonly eliminando = signal<number | null>(null);
  
  // Propiedades de paginación
  readonly currentPage = signal<number>(0);
  readonly pageSize = signal<number>(6);
  readonly totalElements = signal<number>(0);

  // ========== FUNCIONES DE ORDENAMIENTO ==========
  
  /** Ordena inscripciones por ID de menor a mayor */
  private ordenarInscripciones(inscripciones: EnrollmentWithDate[]): EnrollmentWithDate[] {
    if (!inscripciones || inscripciones.length === 0) return [];
    
    return [...inscripciones].sort((a, b) => {
      const idA = a.id ?? Infinity;
      const idB = b.id ?? Infinity;
      return idB - idA;// Ascendente: 1, 2, 3...
    });
  }

  readonly inscripcionesFiltradas = computed(() => {
    const term = this.filtro().toLowerCase().trim();
    let lista = this.inscripciones();
    
    // Aplicar filtro
    if (term) {
      lista = lista.filter(ins => 
        ins.projectId?.toString().includes(term) || 
        ins.roleInCourse?.toLowerCase().includes(term)
      );
    }
    
    // Ordenar por ID de menor a mayor
    return this.ordenarInscripciones(lista);
  });

  readonly inscripcionesPaginadas = computed(() => {
    const start = this.currentPage() * this.pageSize();
    const end = start + this.pageSize();
    return this.inscripcionesFiltradas().slice(start, end);
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarMisCursos();
    }
  }

  cargarMisCursos(): void {
    const userId = this.authService.getUserId();
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    this.cargando.set(true);
    
    this.enrollmentService.search({ userId }).subscribe({
      next: (res: any) => {
        let activas = (res.content || [])
          .filter((e: Enrollment) => e.activo)
          .map((e: Enrollment) => ({
            ...e,
            fechaInscripcion: (e as any).createdAt || new Date() 
          }));
        
        // Ordenar por ID de menor a mayor
        activas = this.ordenarInscripciones(activas);
        
        this.inscripciones.set(activas);
        this.totalElements.set(activas.length);
        this.currentPage.set(0);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.totalElements.set(0);
        this.snackBar.open('Error al cargar las inscripciones', 'Cerrar', { duration: 3000 });
      }
    });
  }

  //
  confirmarBaja(enrollment: EnrollmentWithDate, event: Event): void {
    event.stopPropagation();
    
    let dialogData: ConfirmDialogData;
    
    // Personalizar según el progreso
    if (enrollment.progressPercentage === 100) {
      // No debería llegar aquí porque el botón está deshabilitado, pero por seguridad
      return;
    } 
   else if (enrollment.progressPercentage === 0) {
      dialogData = {
        title: '¿Dar de baja?',
        message: `Proyecto #${enrollment.projectId}\n\nAún no has comenzado este proyecto. ¿Deseas darte de baja?\n\nPodrás volver a inscribirte cuando quieras.`,
        icon: 'info',
        confirmText: 'Sí, dar de baja',
        cancelText: 'No, continuar',
        color: 'primary',  // Cambiado de 'warn' a 'primary' para que coincida con el tipo
        type: 'primary'
      };
    }
    else if (enrollment.progressPercentage && enrollment.progressPercentage < 30) {
      dialogData = {
        title: '¿Estás seguro?',
        message: `Proyecto #${enrollment.projectId}\n\nHas avanzado ${enrollment.progressPercentage}%.\n\nSi te das de baja, perderás este progreso. ¿Continuar?`,
        icon: 'warning',
        confirmText: 'Sí, dar de baja',
        cancelText: 'No, seguir aprendiendo',
        color: 'warn',
        type: 'warn'
      };
    }
    else if (enrollment.progressPercentage && enrollment.progressPercentage < 70) {
      dialogData = {
        title: '¡Cuidado! Avance significativo',
        message: `Proyecto #${enrollment.projectId}\n\n📊 Progreso actual: ${enrollment.progressPercentage}%\n🎯 Rol: ${this.getRoleLabel(enrollment.roleInCourse)}\n\n⚠️ Has avanzado más de la mitad del proyecto.\n\nSi te das de baja, perderás TODO tu progreso.\n\n¿Realmente deseas continuar?`,
        icon: 'delete_forever',
        confirmText: 'Sí, eliminar mi progreso',
        cancelText: 'No, quiero continuar',
        color: 'warn',
        type: 'warn'
      };
    }
    else {
      dialogData = {
        title: '🚨 ¡ATENCIÓN! Proyecto casi completado',
        message: `Proyecto #${enrollment.projectId}\n\n📈 Progreso: ${enrollment.progressPercentage}%\n⭐ Rol: ${this.getRoleLabel(enrollment.roleInCourse)}\n\n🔥 ¡Estás muy cerca de completar este proyecto!\n\nSi te das de baja ahora, perderás TODO el progreso y tendrías que empezar desde cero.\n\n¿Estás SEGURO de que quieres darte de baja?`,
        icon: 'error',
        confirmText: 'Sí, estoy seguro',
        cancelText: 'No, quiero terminarlo',
        color: 'warn',
        type: 'warn'
      };
    }
    
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '480px',
      data: dialogData,
      disableClose: false
    });
    
    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.darDeBaja(enrollment);
      }
    });
  }

  //
  darDeBaja(enrollment: EnrollmentWithDate): void {
    if (!enrollment.id) {
      this.snackBar.open('Error: No se pudo identificar la inscripción', 'Cerrar', { duration: 3000 });
      return;
    }

    this.eliminando.set(enrollment.id);
    
    // ✅ CORREGIDO: usar deleteById en lugar de delete
    this.enrollmentService.deleteById(enrollment.id).subscribe({
      next: () => {
        // Eliminar la inscripción de la lista local
        const inscripcionesActualizadas = this.inscripciones().filter(e => e.id !== enrollment.id);
        this.inscripciones.set(inscripcionesActualizadas);
        this.totalElements.set(inscripcionesActualizadas.length);
        
        // Ajustar página si es necesario
        const maxPage = Math.max(0, Math.ceil(this.totalElements() / this.pageSize()) - 1);
        if (this.currentPage() > maxPage) {
          this.currentPage.set(maxPage);
        }
        
        this.eliminando.set(null);
        
        this.snackBar.open(
          `Te has dado de baja del Proyecto #${enrollment.projectId} correctamente`,
          'Cerrar',
          { duration: 5000 }
        );
      },
      error: (error) => {
        this.eliminando.set(null);
        console.error('Error al dar de baja:', error);
        
        let mensajeError = 'Error al procesar la solicitud. Por favor, intenta nuevamente.';
        if (error.status === 403) {
          mensajeError = 'No tienes permisos para realizar esta acción';
        } else if (error.status === 404) {
          mensajeError = 'La inscripción ya no existe o fue eliminada previamente';
        }
        
        this.snackBar.open(mensajeError, 'Cerrar', { duration: 5000 });
      }
    });
  }

  actualizarFiltro(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.filtro.set(valor);
    this.currentPage.set(0);
    this.totalElements.set(this.inscripcionesFiltradas().length);
  }

  cambiarPagina(event: any): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  irAlProyecto(projectId: number | undefined): void {
    if (projectId) {
      this.router.navigate(['/aprender', projectId]);
    }
  }

  irAExplorar(): void {
    this.router.navigate(['/dashboard/proyectos/explorar']);
  }

  volver(): void {
    this.location.back();
  }
  
  getRoleIcon(role: string): string {
    switch(role) {
      case 'LEARNER': return 'school';
      case 'MENTOR': return 'stars';
      case 'COLLABORATOR': return 'group';
      default: return 'person';
    }
  }

  getRoleLabel(role: string): string {
    switch(role) {
      case 'LEARNER': return 'ESTUDIANTE';
      case 'MENTOR': return 'MENTOR';
      case 'COLLABORATOR': return 'COLABORADOR';
      default: return role;
    }
  }
}