// import { Component, inject, OnInit, ViewChild, PLATFORM_ID, signal } from '@angular/core';
// import { isPlatformBrowser, CommonModule } from '@angular/common';
// import { Validators } from '@angular/forms';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
// import { Router } from '@angular/router';

// // Componentes Genéricos y de Diálogo
// import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
// import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
// import { ConfirmDialogComponent } from '../../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// // Servicios y Modelos
// import { FormFieldConfig } from '../../../../models/mantinace/generics/generic-form.model';
// import { EnrollmentService } from '../../../../services/maintinance/enrollments/enrollment.service';
// import { ProjectService } from '../../../../services/maintinance/projects/project.service';
// import { AuthService } from '../../../../../core/auth/services/auth.service';

// @Component({
//   selector: 'app-enrollments-maintenance',
//   standalone: true,
//   imports: [CommonModule, GenericMaintenanceComponent, MatDialogModule, MatSnackBarModule],
//   templateUrl: './enrollments-maintenance.component.html',
//   styleUrl: './enrollments-maintenance.component.scss'
// })
// export class EnrollmentsMaintenanceComponent implements OnInit {

//   private readonly enrollmentService = inject(EnrollmentService);
//   private readonly projectService = inject(ProjectService);
//   private readonly authService = inject(AuthService);
//   private readonly dialog = inject(MatDialog);
//   private readonly snackBar = inject(MatSnackBar);
//   private readonly router = inject(Router);
//   private readonly platformId = inject(PLATFORM_ID);

//   @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

//   // Signal para almacenar las opciones de proyectos cargadas desde el servidor
//   private readonly projectOptions = signal<{value: any, label: string}[]>([]);

//   readonly enrollmentColumns = [
//     { key: 'id', label: 'ID' },
//     { key: 'userName', label: 'Usuario' },    
//     { key: 'projectName', label: 'Proyecto' }, 
//     { key: 'roleInCourse', label: 'Rol' },
//     { key: 'progressPercentage', label: 'Progreso (%)' },
//     { key: 'activo', label: 'Estado' }         
//   ];

//   ngOnInit(): void {
//     if (isPlatformBrowser(this.platformId)) {
//       this.loadEnrollments();
//       this.loadActiveProjects();
//     }
//   }

//   /**
//    * Carga la lista de proyectos para poblar el selector del formulario
//    */
//   private loadActiveProjects(): void {
//   //  
//     this.projectService.findByCriteria('', 0, 100).subscribe({
//       next: (res) => {
//         const options = res.content
//           .filter(p => p.activo) // Solo proyectos activos
//           .map(p => ({ 
//             value: p.id,      // 🆔 El ID numérico que irá al backend
//             label: p.title    // 🏷️ El nombre que verás en el desplegable
//           }));

//         // 🔥 ESTA ES LA BANDERA QUE NECESITAS VER:
//         console.log('--- 📋 CONTENIDO DEL SELECTOR DE PROYECTOS ---');
//         console.table(options);  
        
//         this.projectOptions.set(options);
        
//         // 💡 Tip: Descomenta esto para verificar qué IDs tiene Angular
//         // console.table(this.projectOptions()); 
//       },
//       error: (err) => console.error('❌ Error cargando proyectos:', err)
//     });
//   }

  
//   /**
//    * Define la configuración del formulario dinámicamente
//    * Ahora usamos 'readonly' y 'disabled' ya que tu interfaz los soporta
//    */
//     private getFormFields(isEdit: boolean = false, projects: {value: any, label: string}[] = []): FormFieldConfig[] {
//     return [
//       {
//         key: 'userId', 
//         label: 'ID de Usuario', 
//         type: 'number',
//         icon: 'person', 
//         validators: [Validators.required],
//         readonly: true, 
//         disabled: false 
//       },
//       {
//         key: 'projectId', 
//         label: 'Proyecto Destino', 
//         type: 'select',
//         icon: 'assignment', 
//         validators: [Validators.required],
//         options: projects.length > 0 ? projects : this.projectOptions(),
//         readonly: isEdit // Sugerencia: Normalmente no se cambia el proyecto de una inscripción ya hecha
//       },
//       {
//         key: 'roleInCourse', 
//         label: 'Rol en el Curso', 
//         type: 'select',
//         icon: 'badge', 
//         validators: [Validators.required],
//         options: [
//           { value: 'LEARNER', label: 'Estudiante (Learner)' },
//           { value: 'MENTOR', label: 'Mentor' },
//           { value: 'COLLABORATOR', label: 'Colaborador' }
//         ]
//       },
//       // --- 🆕 CAMPO ESTADO AÑADIDO ---
//       {
//         key: 'activo', 
//         label: 'Estado de la Inscripción', 
//         type: 'select',
//         icon: 'power_settings_new', 
//         validators: [Validators.required],
//         options: [
//           { value: true, label: 'Activo' },
//           { value: false, label: 'Inactivo' }
//         ]
//       },
//       // ------------------------------
//       {
//         key: 'progressPercentage', 
//         label: 'Porcentaje de Progreso', 
//         type: 'number',
//         icon: 'trending_up', 
//         validators: [Validators.min(0), Validators.max(100)]
//       }
//     ];
//   }

  
//   //
//   loadEnrollments(page: number = 0, size: number = 10): void {
//     if (!isPlatformBrowser(this.platformId)) return;

//     this.enrollmentService.findAll(page, size).subscribe({
//       next: (res) => {
//         if (this.maintenance) {
//           this.maintenance.setData(res.content);
//         }
//       },
//       error: (err) => {
//         if (err.status !== 401) this.showMsg('❌ Error al cargar inscripciones');
//       }
//     });
//   }

//   // 
//   handleCreate(): void {
//   const currentUserId = this.authService.getUserId();
//   const projects = this.projectOptions();

//   const dialogRef = this.dialog.open(GenericFormComponent, {
//     width: '600px',
//     maxWidth: '95vw',
//     data: { 
//       title: 'Nueva Inscripción', 
//       config: this.getFormFields(false, projects), 
//       item: { 
//         userId: currentUserId, 
//         projectId: null, // Selección manual obligatoria
//         roleInCourse: 'LEARNER',
//         progressPercentage: 0,
//         activo: true // 🆕 Se añade para que el selector de estado aparezca como "Activo" por defecto
//       }
//     }
//   });

//   dialogRef.afterClosed().subscribe(result => {
//     if (result) {
//       // 🚩 BANDERA: Verás que ahora el JSON incluye "activo": true
//       console.log('🚩 DATOS A ENVIAR:', JSON.stringify(result, null, 2));
      
//       this.enrollmentService.save(result).subscribe({
//         next: (response) => {
//           console.log('✅ ÉXITO:', response);
//           this.showMsg('✅ Inscripción creada correctamente');
//           this.loadEnrollments();
//         },
//         error: (err) => {
//           console.group('❌ ERROR EN PETICIÓN');
//           console.log('Status:', err.status);
//           console.log('Mensaje:', err.error?.message || 'No hay mensaje');
//           console.groupEnd();

//           const errorMsg = err.error?.message || 'El usuario ya está en este proyecto';
//           this.showMsg(`⚠️ ${errorMsg}`);
//         }
//       });
//     }
//   });
// }

//   //
//   handleEdit(enrollment: any): void {
//     const dialogRef = this.dialog.open(GenericFormComponent, {
//       width: '600px',
//       maxWidth: '95vw',
//       data: { 
//         title: 'Editar Inscripción', 
//         // 1. Pasamos true para indicar edición y las opciones actuales de proyectos
//         config: this.getFormFields(true, this.projectOptions()), 
//         // 2. Pasamos una copia del objeto para no modificar la tabla directamente
//         item: { ...enrollment } 
//       }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         /**
//          * 3. LIMPIEZA DE DATOS (Destructuring)
//          * Extraemos los campos que el backend NO espera en el DTO de actualización.
//          * Por ejemplo: userName, projectName o fechas de auditoría.
//          */
//         const { 
//           userName, 
//           projectName, 
//           createdAt, 
//           updatedAt, 
//           id, // El ID normalmente va en la URL, no en el body
//           ...payload 
//         } = result;

//         // 4. Llamada al servicio de actualización
//         this.enrollmentService.update(enrollment.id, payload).subscribe({
//           next: () => {
//             this.showMsg('✅ Inscripción actualizada con éxito');
//             this.loadEnrollments(); // Refrescar la tabla
//           },
//           error: (err) => {
//             // Si el backend devuelve un error de validación o conflicto
//             const errorMsg = err.error?.message || '❌ Error al actualizar la inscripción';
//             this.showMsg(errorMsg);
//             console.error('Error en update:', err);
//           }
//         });
//       }
//     });
//   }

//   //
//   handleDelete(enrollment: any): void {
//     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//       width: '400px',
//       data: { 
//         title: 'Anular Inscripción', 
//         message: `¿Estás seguro de eliminar la inscripción #${enrollment.id}?` 
//       }
//     });

//     dialogRef.afterClosed().subscribe(confirmed => {
//       if (confirmed && enrollment.id) {
//         this.enrollmentService.deleteById(enrollment.id).subscribe({
//           next: () => {
//             this.showMsg('✅ Inscripción eliminada');
//             this.loadEnrollments();
//           },
//           error: (err) => this.showMsg(err.error?.message || '❌ No se pudo eliminar')
//         });
//       }
//     });
//   }

//   goBack(): void {
//     this.router.navigate(['/maintenance']);
//   }

//   private showMsg(msg: string): void {
//     this.snackBar.open(msg, 'OK', { duration: 3000 });
//   }
// }

import { Component, inject, OnInit, ViewChild, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

// Componentes
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { EnrollmentService } from '../../../../features/services/maintinance/enrollments/enrollment.service';
import { ProjectService } from '../../../../features/services/maintinance/projects/project.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios

@Component({
  selector: 'app-enrollments-maintenance',
  standalone: true,
  imports: [CommonModule, GenericMaintenanceComponent, MatDialogModule, MatSnackBarModule],
  templateUrl: './enrollments-maintenance.component.html',
  styleUrl: './enrollments-maintenance.component.scss'
})
export class EnrollmentsMaintenanceComponent implements OnInit {

  private readonly enrollmentService = inject(EnrollmentService);
  private readonly projectService = inject(ProjectService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  // Signals para un renderizado reactivo eficiente en Angular 19/20
  private readonly projectOptions = signal<{value: any, label: string}[]>([]);
  protected readonly isBrowser = signal<boolean>(false);

  readonly enrollmentColumns = [
    { key: 'id', label: 'ID' },
    { key: 'userName', label: 'Usuario' },    
    { key: 'projectName', label: 'Proyecto' }, 
    { key: 'roleInCourse', label: 'Rol' },
    { key: 'progressPercentage', label: 'Progreso (%)' },
    { key: 'activo', label: 'Estado' }         
  ];

  ngOnInit(): void {
    // Establecemos si estamos en el navegador para habilitar interacciones UI
    this.isBrowser.set(isPlatformBrowser(this.platformId));

    if (this.isBrowser()) {
      this.loadEnrollments();
      this.loadActiveProjects();
    }
  }

  private loadActiveProjects(): void {
    this.projectService.findByCriteria('', 0, 100).subscribe({
      next: (res) => {
        const options = res.content
          .filter(p => p.activo)
          .map(p => ({ value: p.id, label: p.title }));
        this.projectOptions.set(options);
      },
      error: (err) => console.error('Error cargando proyectos:', err)
    });
  }

  private getFormFields(isEdit: boolean = false, projects: {value: any, label: string}[] = []): FormFieldConfig[] {
    return [
      {
        key: 'userId', label: 'ID de Usuario', type: 'number', icon: 'person', 
        validators: [Validators.required], readonly: true 
      },
      {
        key: 'projectId', label: 'Proyecto Destino', type: 'select', icon: 'assignment', 
        validators: [Validators.required],
        options: projects.length > 0 ? projects : this.projectOptions(),
        readonly: isEdit 
      },
      {
        key: 'roleInCourse', label: 'Rol en el Curso', type: 'select', icon: 'badge', 
        validators: [Validators.required],
        options: [
          { value: 'LEARNER', label: 'Estudiante (Learner)' },
          { value: 'MENTOR', label: 'Mentor' },
          { value: 'COLLABORATOR', label: 'Colaborador' }
        ]
      },
      {
        key: 'activo', label: 'Estado', type: 'select', icon: 'power_settings_new', 
        validators: [Validators.required],
        options: [{ value: true, label: 'Activo' }, { value: false, label: 'Inactivo' }]
      },
      {
        key: 'progressPercentage', label: 'Progreso', type: 'number', icon: 'trending_up', 
        validators: [Validators.min(0), Validators.max(100)]
      }
    ];
  }

  loadEnrollments(page: number = 0, size: number = 10): void {
    this.enrollmentService.findAll(page, size).subscribe({
      next: (res) => {
        if (this.maintenance) this.maintenance.setData(res.content);
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar datos');
      }
    });
  }

  handleCreate(): void {
    if (!this.isBrowser()) return; // Protección extra para SSR

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      data: { 
        title: 'Nueva Inscripción', 
        config: this.getFormFields(false, this.projectOptions()), 
        item: { 
          userId: this.authService.getUserId(), 
          roleInCourse: 'LEARNER', 
          progressPercentage: 0, 
          activo: true 
        }
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.enrollmentService.save(result).subscribe({
          next: () => {
            this.showMsg('✅ Creado correctamente');
            this.loadEnrollments();
          },
          error: (err) => this.showMsg(`⚠️ ${err.error?.message || 'Error'}`)
        });
      }
    });
  }

  handleEdit(enrollment: any): void {
    if (!this.isBrowser()) return;

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      data: { 
        title: 'Editar Inscripción', 
        config: this.getFormFields(true, this.projectOptions()), 
        item: { ...enrollment } 
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const { userName, projectName, createdAt, updatedAt, id, ...payload } = result;
        this.enrollmentService.update(enrollment.id, payload).subscribe({
          next: () => {
            this.showMsg('✅ Actualizado con éxito');
            this.loadEnrollments();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error')
        });
      }
    });
  }

  handleDelete(enrollment: any): void {
    if (!this.isBrowser()) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { title: 'Eliminar', message: `¿Eliminar inscripción #${enrollment.id}?` }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && enrollment.id) {
        this.enrollmentService.deleteById(enrollment.id).subscribe({
          next: () => {
            this.showMsg('✅ Eliminado');
            this.loadEnrollments();
          },
          error: (err) => this.showMsg('❌ Error al eliminar')
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/maintenance']);
  }

  private showMsg(msg: string): void {
    if (this.isBrowser()) {
      this.snackBar.open(msg, 'OK', { duration: 3000 });
    }
  }
}