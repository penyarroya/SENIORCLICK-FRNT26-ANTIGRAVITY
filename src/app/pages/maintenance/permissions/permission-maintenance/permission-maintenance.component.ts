// import { Component, OnInit, AfterViewInit, ViewChild, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { Validators } from '@angular/forms';

// // Componentes Reutilizables
// import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
// import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
// import { ConfirmDialogComponent } from '../../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// // Servicios y Modelos
// import { PermissionDTO } from '../../../../models/mantinace/permisions/permission.models';
// import { FormFieldConfig } from '../../../../models/mantinace/generics/generic-form.model';
// import { PermissionService } from '../../../../services/maintinance/permissions/permission.service';

// // Estilos/Material compartido
// import { MaterialModules } from '../../../../../shared/materials/material.collection';

// @Component({
//   selector: 'app-permission-maintenance',
//   standalone: true,
//   imports: [
//     CommonModule,
//     GenericMaintenanceComponent, 
//     ...MaterialModules, 
//     MatSnackBarModule,
//     MatDialogModule
//   ],
//   templateUrl: './permission-maintenance.component.html',
//   styleUrl: './permission-maintenance.component.scss',
// })
// export class PermissionMaintenanceComponent implements OnInit, AfterViewInit {
//   private permissionService = inject(PermissionService);
//   private snackBar = inject(MatSnackBar);
//   private dialog = inject(MatDialog);

//   @ViewChild('maintenanceTable') maintenanceTable!: GenericMaintenanceComponent;

//   roleColumns = [
//     { key: 'id', label: 'ID' },
//     { key: 'name', label: 'Nombre del Permiso' }
//   ];

//   ngOnInit(): void { }

//   ngAfterViewInit(): void {
//     this.loadPermissions();
//   }

//   loadPermissions(): void {
//     this.permissionService.findAll().subscribe({
//       next: (data) => {
//         if (this.maintenanceTable) {
//           this.maintenanceTable.setData(data);
//         }
//       },
//       error: () => this.showMsg('Error al cargar los permisos')
//     });
//   }

//   handleCreate(): void {
//     this.openDialog('Registrar Nuevo Permiso');
//   }

//   handleEdit(permission: PermissionDTO): void {
//     this.openDialog('Actualizar Permiso', permission);
//   }

//   handleDelete(permission: PermissionDTO): void {
//     this.dialog.open(ConfirmDialogComponent, {
//       width: '400px',
//       data: {
//         title: 'Eliminar Permiso',
//         message: `¿Estás seguro de que deseas eliminar el permiso "${permission.name}"?`
//       }
//     }).afterClosed().subscribe(confirmed => {
//       if (confirmed && permission.id) {
//         this.permissionService.delete(permission.id).subscribe({
//           next: () => {
//             this.showMsg('Permiso eliminado correctamente');
//             this.loadPermissions();
//           },
//           error: () => this.showMsg('No se pudo eliminar el permiso')
//         });
//       }
//     });
//   }

//   private openDialog(title: string, item: PermissionDTO | null = null): void {
//     const config: FormFieldConfig[] = [
//       { 
//         key: 'name', 
//         label: 'Nombre del Permiso', 
//         type: 'text', 
//         validators: [Validators.required, Validators.maxLength(100)] 
//       }
//     ];

//     const dialogRef = this.dialog.open(GenericFormComponent, {
//       width: '550px',       // Aumentado de 400px a 550px para evitar scroll horizontal
//       maxWidth: '95vw',     // Se adapta a pantallas pequeñas
//       disableClose: true,   // Opcional: evita cerrar al hacer clic fuera
//       data: { title, config, item }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (!result) return;

//       if (item) {
//         this.permissionService.update(item.id!, result).subscribe({
//           next: () => {
//             this.showMsg('Permiso actualizado');
//             this.loadPermissions();
//           },
//           error: () => this.showMsg('Error al actualizar')
//         });
//       } else {
//         this.permissionService.create(result).subscribe({
//           next: () => {
//             this.showMsg('Permiso creado');
//             this.loadPermissions();
//           },
//           error: () => this.showMsg('Error al crear')
//         });
//       }
//     });
//   }

//   private showMsg(msg: string): void {
//     this.snackBar.open(msg, 'Cerrar', { duration: 3000 });
//   }
// }

import { Component, OnInit, ViewChild, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router'; // Añadido para consistencia

// Componentes Reutilizables
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { PermissionService } from '../../../../features/services/maintinance/permissions/permission.service';
import { MaterialModules } from '../../../../shared/materials/material.collection';
import { PermissionDTO } from '../../../../features/models/mantinace/permisions/permission.models';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';

// Servicios y Modelos

// Estilos/Material compartido

@Component({
  selector: 'app-permission-maintenance',
  standalone: true,
  imports: [
    CommonModule,
    GenericMaintenanceComponent, 
    ...MaterialModules, 
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './permission-maintenance.component.html',
  styleUrl: './permission-maintenance.component.scss',
})
export class PermissionMaintenanceComponent implements OnInit {
  
  private readonly permissionService = inject(PermissionService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenanceTable!: GenericMaintenanceComponent;

  readonly roleColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Nombre del Permiso' }
  ];

  ngOnInit(): void {
    // 🛡️ En SSR, iniciamos la carga solo en el cliente
    if (isPlatformBrowser(this.platformId)) {
      this.loadPermissions();
    }
  }

  loadPermissions(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.permissionService.findAll().subscribe({
      next: (data) => {
        if (this.maintenanceTable) {
          this.maintenanceTable.setData(data);
        }
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar los permisos');
      }
    });
  }

  handleCreate(): void {
    this.openDialog('Registrar Nuevo Permiso');
  }

  handleEdit(permission: PermissionDTO): void {
    this.openDialog('Actualizar Permiso', permission);
  }

  handleDelete(permission: PermissionDTO): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Eliminar Permiso',
        message: `¿Estás seguro de que deseas eliminar el permiso "${permission.name}"?`,
        icon: 'delete',
        type: 'warn',
        color: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && permission.id) {
        this.permissionService.delete(permission.id).subscribe({
          next: () => {
            this.showMsg('✅ Permiso eliminado correctamente');
            this.loadPermissions();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ No se pudo eliminar el permiso')
        });
      }
    });
  }

  private openDialog(title: string, item: PermissionDTO | null = null): void {
    const config: FormFieldConfig[] = [
      { 
        key: 'name', 
        label: 'Nombre del Permiso', 
        type: 'text', 
        icon: 'key', // Añadido icono para consistencia visual
        validators: [Validators.required, Validators.maxLength(100)] 
      }
    ];

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '550px',
      maxWidth: '95vw',
      disableClose: true,
      data: { title, config, item }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      if (item?.id) {
        this.permissionService.update(item.id, result).subscribe({
          next: () => {
            this.showMsg('✅ Permiso actualizado');
            this.loadPermissions();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      } else {
        this.permissionService.create(result).subscribe({
          next: () => {
            this.showMsg('✅ Permiso creado');
            this.loadPermissions();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear')
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/maintenance']);
  }

  private showMsg(msg: string): void {
    this.snackBar.open(msg, 'OK', { duration: 3000 });
  }
}