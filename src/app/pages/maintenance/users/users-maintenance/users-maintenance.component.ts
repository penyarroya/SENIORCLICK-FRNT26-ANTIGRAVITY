import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

// Componentes Genéricos
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { UserService } from '../../../../features/services/maintinance/users/user.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios y Modelos

@Component({
  selector: 'app-users-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './users-maintenance.component.html',
  styleUrl: './users-maintenance.component.scss'
})
export class UsersMaintenanceComponent implements OnInit {

  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly userColumns = [
    { key: 'id', label: 'ID' },
    { key: 'username', label: 'Usuario' },
    { key: 'email', label: 'Email' },
    { key: 'activo', label: 'Estado' }
  ];

  readonly userFields: FormFieldConfig[] = [
    { 
      key: 'username', label: 'Nombre de Usuario', type: 'text', 
      icon: 'account_circle', 
      validators: [Validators.required, Validators.minLength(3)] 
    },
    { 
      key: 'email', label: 'Correo Electrónico', type: 'email', 
      icon: 'alternate_email',
      validators: [
        Validators.required, 
        Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
      ] 
    },
    { 
      key: 'password', label: 'Contraseña', type: 'password', 
      icon: 'lock',
      validators: [
        Validators.required, 
        Validators.minLength(9),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/)
      ] 
    },
    { key: 'firstName', label: 'Nombre', type: 'text', icon: 'face', validators: [Validators.required] },
    { key: 'lastName', label: 'Apellidos', type: 'text', icon: 'badge', validators: [Validators.required] },
    { 
      key: 'activo', label: 'Estado', type: 'select', 
      icon: 'rule',
      options: [{value: true, label: 'Activo'}, {value: false, label: 'Inactivo'}] 
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUsers();
    }
  }

  loadUsers(page: number = 0, size: number = 50): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.userService.findAll(page, size).subscribe({
      next: (res) => {
        if (this.maintenance) {
          this.maintenance.setData(res.content);
        }
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar usuarios');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Registrar Nuevo Usuario', config: this.userFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.userService.create(result).subscribe({
          next: () => {
            this.showMsg('✅ Usuario creado correctamente');
            this.loadUsers();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear usuario')
        });
      }
    });
  }

  handleEdit(user: any): void {
    // 🛡️ Filtramos el campo 'password' para que no aparezca en la edición simple
    const editConfig = this.userFields.filter(f => f.key !== 'password');

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Actualizar Usuario', config: editConfig, item: user }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.userService.update(user.id, result).subscribe({
          next: () => {
            this.showMsg('✅ Usuario actualizado');
            this.loadUsers();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(user: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '90%',
      maxWidth: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Eliminar Usuario',
        message: `¿Estás seguro de que deseas eliminar al usuario "${user.username}"? Esta acción no se puede deshacer.`,
        icon: 'person_off',
        type: 'warn',
        color: 'warn'
      },
      disableClose: true 
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && user.id) {
        this.userService.delete(user.id).subscribe({
          next: () => {
            this.showMsg('✅ Usuario eliminado correctamente');
            this.loadUsers();
          },
          error: (err) => {
            const errorMsg = err.error?.message || 'No se pudo eliminar el usuario.';
            this.showMsg(`❌ ${errorMsg}`);
          }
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