import { Component, OnInit, ViewChild, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { RoleDTO } from '../../../../features/models/mantinace/roles/role.model';
import { RoleService } from '../../../../features/services/maintinance/roles/role.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-role-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './role-maintenance.component.html',
  styleUrl: './role-maintenance.component.scss',
})
export class RoleMaintenanceComponent implements OnInit {
  
  private readonly roleService = inject(RoleService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenanceTable!: GenericMaintenanceComponent;

  // 1. Columnas: Definimos 'permissionsList' como la key que contendrá el string formateado
  readonly roleColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Nombre del Rol' },
    { key: 'permissionsList', label: 'Permisos Asignados' }
  ];

  // 2. Opciones de permisos (Idealmente vendrían de un PermissionService)
  private readonly PERMISSION_OPTIONS = [
    { value: 'READ_PRIVILEGES', label: 'Lectura' },
    { value: 'WRITE_PRIVILEGES', label: 'Escritura' },
    { value: 'DELETE_PRIVILEGES', label: 'Eliminación' },
    { value: 'UPDATE_PRIVILEGES', label: 'Actualización' }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadRoles();
    }
  }

  loadRoles(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.roleService.findAll().subscribe({
      next: (roles) => {
        // Mapeamos los roles para crear el string legible de permisos que usará la tabla
        const dataForTable = roles.map(role => ({
          ...role,
          permissionsList: role.permissions && role.permissions.length > 0 
            ? role.permissions.join(', ') 
            : 'Sin permisos'
        }));
        
        if (this.maintenanceTable) {
          this.maintenanceTable.setData(dataForTable);
        }
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al conectar con el servidor de roles');
      }
    });
  }

  handleCreate(): void {
    this.openRoleDialog('Registrar Nuevo Rol');
  }

  handleEdit(role: RoleDTO): void {
    this.openRoleDialog('Actualizar Rol', role);
  }

  handleDelete(role: RoleDTO) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '90%',
      maxWidth: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Eliminar Rol',
        message: `¿Estás seguro de que deseas eliminar el rol "${role.name}"? Esta acción no se puede deshacer.`,
        icon: 'delete',
        type: 'warn',
        color: 'warn'
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && role.id) {
        this.roleService.delete(role.id).subscribe({
          next: () => {
            this.showMsg('✅ Rol eliminado correctamente');
            this.loadRoles();
          },
          error: (err) => {
            const errorMsg = err.error?.message || 'No se pudo eliminar el rol. Verifique si tiene usuarios asignados.';
            this.showMsg(`❌ ${errorMsg}`);
          }
        });
      }
    });
  }

  private openRoleDialog(title: string, item: RoleDTO | null = null): void {
    const config: FormFieldConfig[] = [
      { 
        key: 'name', 
        label: 'Nombre del Rol', 
        type: 'text', 
        icon: 'badge',
        validators: [Validators.required, Validators.minLength(3)] 
      },
      { 
        key: 'permissions', 
        label: 'Permisos del Sistema', 
        type: 'select', 
        icon: 'security',
        multiple: true, // Habilita multi-select
        options: this.PERMISSION_OPTIONS,
        validators: [Validators.required] 
      }
    ];

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '500px',
      maxWidth: '95vw',
      data: { title, config, item }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;

      if (item?.id) {
        this.roleService.update(item.id, result).subscribe({
          next: () => {
            this.showMsg('✅ Rol actualizado con éxito');
            this.loadRoles();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar el rol')
        });
      } else {
        this.roleService.create(result).subscribe({
          next: () => {
            this.showMsg('✅ Rol registrado con éxito');
            this.loadRoles();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al registrar el rol')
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