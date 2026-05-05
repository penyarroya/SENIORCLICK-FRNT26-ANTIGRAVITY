// import { Component, inject, OnInit, ViewChild } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { Validators } from '@angular/forms';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
// import { Router } from '@angular/router'; // Añadido para el goBack

// import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
// import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
// import { FormFieldConfig } from '../../../../models/mantinace/generics/generic-form.model';
// import { InstitutionService } from '../../../../services/maintinance/institutions/institution.service';
// import { ConfirmDialogComponent } from '../../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// @Component({
//   selector: 'app-institutions-maintenance',
//   standalone: true,
//   imports: [
//     CommonModule, 
//     GenericMaintenanceComponent, 
//     MatDialogModule, 
//     MatSnackBarModule
//   ],
//   templateUrl: './institutions-maintenance.component.html',
//   styleUrl: './institutions-maintenance.component.scss'
// })
// export class InstitutionsMaintenanceComponent implements OnInit {
  
//   private readonly institutionService = inject(InstitutionService);
//   private readonly dialog = inject(MatDialog);
//   private readonly snackBar = inject(MatSnackBar);
//   private readonly router = inject(Router);

//   // Referencia EXACTA como en Users
//   @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

//   readonly instColumns = [
//     { key: 'id', label: 'ID' },
//     { key: 'name', label: 'Institución' },
//     { key: 'address', label: 'Dirección' },
//     { key: 'email', label: 'Email' },
//     { key: 'activo', label: 'Estado' }
//   ];

//   // readonly instFields: FormFieldConfig[] = [
//   //   { key: 'name', label: 'Nombre Institución', type: 'text', icon: 'business', validators: [Validators.required] },
//   //   { key: 'address', label: 'Dirección', type: 'text', icon: 'place', validators: [Validators.required] },
//   //   { key: 'email', label: 'Correo Electrónico', type: 'email', icon: 'email', validators: [Validators.required, Validators.email] },
//   //   { 
//   //     key: 'activo', label: 'Estado', type: 'select', 
//   //     icon: 'rule',
//   //     options: [{value: true, label: 'Activo'}, {value: false, label: 'Inactivo'}] 
//   //   }
//   // ];

//   readonly instFields: FormFieldConfig[] = [
//     { 
//       key: 'name', 
//       label: 'Nombre Institución', 
//       type: 'text', 
//       icon: 'business', 
//       validators: [Validators.required] 
//     },
//     { 
//       key: 'address', 
//       label: 'Dirección', 
//       type: 'text', 
//       icon: 'place', 
//       validators: [Validators.required] 
//     },
//     { 
//       key: 'email', 
//       label: 'Correo Electrónico', 
//       type: 'email', 
//       icon: 'email', 
//       validators: [Validators.required, Validators.email] 
//     },
//     { 
//       key: 'activo', 
//       label: 'Estado', 
//       type: 'select', 
//       icon: 'rule',
//       options: [
//         { value: true, label: 'Activo' }, 
//         { value: false, label: 'Inactivo' }
//       ] 
//     }
//   ];

//   ngOnInit(): void {
//     this.loadInstitutions();
//   }

//   loadInstitutions(): void {
//     this.institutionService.getAll().subscribe({
//       next: (res) => {
//         if (this.maintenance && res) {
//           this.maintenance.setData(res);
//         }
//       },
//       error: () => this.showMsg('❌ Error al cargar instituciones')
//     });
//   }

//   goBack(): void {
//     this.router.navigate(['/maintenance']);
//   }

//   handleCreate(): void {
//     const dialogRef = this.dialog.open(GenericFormComponent, {
//       width: '600px',
//       maxWidth: '95vw',
//       data: { title: 'Institución', config: this.instFields }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         this.institutionService.create(result).subscribe({
//           next: () => {
//             this.showMsg('✅ Institución creada correctamente');
//             this.loadInstitutions();
//           },
//           error: () => this.showMsg('❌ Error al crear')
//         });
//       }
//     });
//   }

//   //   handleEdit(institution: any): void {
//   //   const dialogRef = this.dialog.open(GenericFormComponent, {
//   //     width: '600px',
//   //     data: { title: 'Editar Institución', config: this.instFields, item: institution }
//   //   });

//   //   dialogRef.afterClosed().subscribe(result => {
//   //     if (result) {
//   //       // Forzamos el envío limpio
//   //       const payload = { ...institution, ...result };
        
//   //       console.log('Enviando al servidor:', payload); // Paso 1: Ver que sale 'true'

//   //       this.institutionService.update(institution.id, payload).subscribe({
//   //         next: (response) => {
//   //           console.log('Respuesta del servidor:', response); // Paso 2: Ver si el servidor devolvió 'true' o 'false'
//   //           this.showMsg('✅ Operación enviada');
//   //           this.loadInstitutions(); 
//   //         }
//   //       });
//   //     }
//   //   });
//   // }

//   handleEdit(institution: any): void {
//     const dialogRef = this.dialog.open(GenericFormComponent, {
//       width: '600px',
//       data: { title: 'Editar Institución', config: this.instFields, item: institution }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         const payload = { ...institution, ...result };
        
//         // REGLA DE SEGURIDAD: Si el usuario marcó "Activo" (true) 
//         // y antes estaba "Inactivo" (false), lanzamos la confirmación especial.
//         if (payload.activo === true && institution.activo === false) {
          
//           const confirmRef = this.dialog.open(ConfirmDialogComponent, {
//             width: '400px',
//             panelClass: 'custom-confirm-panel', // Tu clase CSS global
//             data: {
//               title: 'Confirmar Activación',
//               message: `Al activar "${institution.name}", todas las demás instituciones se desactivarán automáticamente. ¿Deseas continuar?`,
//               icon: 'bolt',
//               type: 'primary',    // Círculo azul
//               color: 'primary',   // Botón azul
//               confirmText: 'SÍ, ACTIVAR',
//               cancelText: 'CANCELAR'
//             }
//           });

//           confirmRef.afterClosed().subscribe(confirmed => {
//             if (confirmed) {
//               this.executeSave(institution.id, payload);
//             }
//           });

//         } else {
//           // Si no está activando (solo editando nombre, dirección, etc.), guarda directo
//           this.executeSave(institution.id, payload);
//         }
//       }
//     });
//   }

//   // Creamos este método auxiliar para no repetir código de guardado
//   private executeSave(id: number, payload: any): void {
//     this.institutionService.update(id, payload).subscribe({
//       next: () => {
//         this.showMsg('✅ Operación realizada con éxito');
//         this.loadInstitutions(); 
//       },
//       error: () => this.showMsg('❌ Error al actualizar')
//     });
//   }

//   // handleDelete(institution: any): void {
//   //   const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//   //     width: '90%',
//   //     maxWidth: '400px',
//   //     data: {
//   //       title: 'Eliminar Institución',
//   //       message: `¿Estás seguro de eliminar "${institution.name}"?`
//   //     },
//   //     disableClose: true 
//   //   });

//   //   dialogRef.afterClosed().subscribe(confirmed => {
//   //     if (confirmed && institution.id) {
//   //       this.institutionService.delete(institution.id).subscribe({
//   //         next: () => {
//   //           this.showMsg('✅ Eliminado correctamente');
//   //           this.loadInstitutions();
//   //         },
//   //         error: () => this.showMsg('❌ No se pudo eliminar.')
//   //       });
//   //     }
//   //   });
//   // }


//   /**
//    * Maneja la eliminación de una institución con diálogo de confirmación moderno.
//    * @param institution El objeto de la institución a eliminar.
//    */
//   handleDelete(institution: any): void {
//     // 1. Abrimos el diálogo configurado con el estilo de advertencia (warn)
//     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//       width: '90%',
//       maxWidth: '400px',
//       panelClass: 'custom-confirm-panel', // Asegura el diseño redondeado y padding 0
//       data: {
//         title: 'Eliminar Institución',
//         message: `¿Estás seguro de eliminar "${institution.name}"? Esta acción no se puede deshacer.`,
//         icon: 'delete',         // Icono de papelera de Material Icons
//         type: 'warn',           // Aplica el fondo rojo suave al círculo del icono
//         color: 'warn',          // Pone el botón de confirmación en color rojo (Material color)
//         confirmText: 'SÍ, ELIMINAR',
//         cancelText: 'CANCELAR'
//       },
//       disableClose: true        // Obliga al usuario a elegir una opción (no cierra al hacer clic fuera)
//     });

//     // 2. Escuchamos la respuesta del usuario
//     dialogRef.afterClosed().subscribe(confirmed => {
//       // Si el usuario hizo clic en "SÍ, ELIMINAR" y tenemos un ID válido
//       if (confirmed && institution.id) {
        
//         // 3. Llamada al microservicio de eliminación
//         this.institutionService.delete(institution.id).subscribe({
//           next: () => {
//             // Notificación de éxito
//             this.showMsg('✅ Institución eliminada correctamente');
//             // Recargamos la tabla para reflejar los cambios
//             this.loadInstitutions();
//           },
//           error: (err) => {
//             console.error('Error al eliminar:', err);
//             this.showMsg('❌ No se pudo eliminar la institución. Intente nuevamente.');
//           }
//         });

//       }
//     });
//   }

//   private showMsg(msg: string): void {
//     this.snackBar.open(msg, 'OK', { duration: 3000 });
//   }
// }

import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { InstitutionService } from '../../../../features/services/maintinance/institutions/institution.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-institutions-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './institutions-maintenance.component.html',
  styleUrl: './institutions-maintenance.component.scss'
})
export class InstitutionsMaintenanceComponent implements OnInit {
  
  private readonly institutionService = inject(InstitutionService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly instColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Institución' },
    { key: 'address', label: 'Dirección' },
    { key: 'email', label: 'Email' },
    { key: 'activo', label: 'Estado' }
  ];

  readonly instFields: FormFieldConfig[] = [
    { key: 'name', label: 'Nombre Institución', type: 'text', icon: 'business', validators: [Validators.required] },
    { key: 'address', label: 'Dirección', type: 'text', icon: 'place', validators: [Validators.required] },
    { key: 'email', label: 'Correo Electrónico', type: 'email', icon: 'email', validators: [Validators.required, Validators.email] },
    { 
      key: 'activo', label: 'Estado', type: 'select', icon: 'rule',
      options: [
        { value: true, label: 'Activo' }, 
        { value: false, label: 'Inactivo' }
      ] 
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInstitutions();
    }
  }

  loadInstitutions(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.institutionService.getAll().subscribe({
      next: (res) => {
        if (this.maintenance && res) {
          this.maintenance.setData(res);
        }
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar instituciones');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Nueva Institución', config: this.instFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.institutionService.create(result).subscribe({
          next: () => {
            this.showMsg('✅ Institución creada correctamente');
            this.loadInstitutions();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear')
        });
      }
    });
  }

  handleEdit(institution: any): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Editar Institución', config: this.instFields, item: institution }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const payload = { ...institution, ...result };
        
        // Lógica especial de Activación Única
        if (payload.activo === true && institution.activo === false) {
          this.confirmActivation(institution.id, payload, institution.name);
        } else {
          this.executeSave(institution.id, payload);
        }
      }
    });
  }

  private confirmActivation(id: number, payload: any, name: string): void {
    const confirmRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Confirmar Activación',
        message: `Al activar "${name}", todas las demás instituciones se desactivarán automáticamente. ¿Deseas continuar?`,
        icon: 'bolt',
        type: 'primary',
        color: 'primary',
        confirmText: 'SÍ, ACTIVAR',
        cancelText: 'CANCELAR'
      }
    });

    confirmRef.afterClosed().subscribe(confirmed => {
      if (confirmed) this.executeSave(id, payload);
    });
  }

  private executeSave(id: number, payload: any): void {
    this.institutionService.update(id, payload).subscribe({
      next: () => {
        this.showMsg('✅ Operación realizada con éxito');
        this.loadInstitutions(); 
      },
      error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
    });
  }

  handleDelete(institution: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '90%',
      maxWidth: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Eliminar Institución',
        message: `¿Estás seguro de eliminar "${institution.name}"? Esta acción no se puede deshacer.`,
        icon: 'delete',
        type: 'warn',
        color: 'warn',
        confirmText: 'SÍ, ELIMINAR',
        cancelText: 'CANCELAR'
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && institution.id) {
        this.institutionService.delete(institution.id).subscribe({
          next: () => {
            this.showMsg('✅ Institución eliminada correctamente');
            this.loadInstitutions();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ No se pudo eliminar')
        });
      }
    });
  }

  goBack(): void { this.router.navigate(['/maintenance']); }
  private showMsg(msg: string): void { this.snackBar.open(msg, 'OK', { duration: 3000 }); }
}