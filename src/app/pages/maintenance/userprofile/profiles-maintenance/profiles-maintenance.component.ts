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
import { UserProfileService } from '../../../../features/services/maintinance/userprofile/user-profile.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios

@Component({
  selector: 'app-profiles-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './profiles-maintenance.component.html',
  styleUrl: './profiles-maintenance.component.scss'
})
export class ProfilesMaintenanceComponent implements OnInit {
  
  private readonly profileService = inject(UserProfileService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly profileColumns = [
    { key: 'userId', label: 'ID Usuario' },
    { key: 'firstName', label: 'Nombre' },
    { key: 'lastName', label: 'Apellidos' },
    { key: 'phone', label: 'Teléfono' }
  ];

  readonly profileFields: FormFieldConfig[] = [
    { 
      key: 'userId', label: 'ID del Usuario', type: 'number', 
      icon: 'fingerprint', 
      validators: [Validators.required] 
    },
    { 
      key: 'firstName', label: 'Nombre', type: 'text', 
      icon: 'person', 
      validators: [Validators.required, Validators.maxLength(100)] 
    },
    { 
      key: 'lastName', label: 'Apellidos', type: 'text', 
      icon: 'badge', 
      validators: [Validators.required, Validators.maxLength(100)] 
    },
    { 
      key: 'phone', label: 'Teléfono', type: 'text', 
      icon: 'phone', 
      validators: [Validators.pattern(/^(\+\d{1,3}[- ]?)?\d{7,15}$/)] 
    },
    { 
      key: 'avatarUrl', label: 'URL Avatar', type: 'text', 
      icon: 'image', 
      validators: [Validators.maxLength(500)] 
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadProfiles();
    }
  }

  loadProfiles(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.profileService.findAll().subscribe({
      next: (res) => {
        if (this.maintenance) this.maintenance.setData(res);
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar perfiles');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Registrar Perfil', config: this.profileFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.profileService.create(result).subscribe({
          next: () => {
            this.showMsg('✅ Perfil creado con éxito');
            this.loadProfiles();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear perfil (¿ID duplicado?)')
        });
      }
    });
  }

  handleEdit(profile: any): void {
    // 🛡️ Bloqueamos el userId en edición para evitar inconsistencias de BD
    const editConfig = this.profileFields.map(f => ({
      ...f,
      disabled: f.key === 'userId'
    }));

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: true,
      data: { title: 'Editar Perfil', config: editConfig, item: profile }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.profileService.update(profile.userId, result).subscribe({
          next: () => {
            this.showMsg('✅ Perfil actualizado');
            this.loadProfiles();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(profile: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Eliminar Perfil',
        message: `¿Estás seguro de eliminar permanentemente el perfil de ${profile.firstName} ${profile.lastName}?`,
        icon: 'person_remove',
        type: 'warn',
        color: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.profileService.delete(profile.userId).subscribe({
          next: () => {
            this.showMsg('✅ Perfil eliminado');
            this.loadProfiles();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al eliminar')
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