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
import { UserProgressDTO } from '../../../../features/models/mantinace/userprogress/user-progress.model';
import { UserProgressService } from '../../../../features/services/maintinance/userProgress/user-progress-maintenance.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios e Interfaces

@Component({
  selector: 'app-user-progress-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './user-progress-maintenance.component.html',
  styleUrl: './user-progress-maintenance.component.scss'
})
export class UserProgressMaintenanceComponent implements OnInit {
//
  private readonly progressService = inject(UserProgressService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly progressColumns = [
    { key: 'id', label: 'ID' },
    { key: 'enrollmentId', label: 'Inscripción ID' },
    { key: 'pageId', label: 'Página ID' },
    { key: 'status', label: 'Estado' },
    { key: 'enrollmentProgress', label: '% Total' }, // 🚀 Nuevo campo visible en tabla
    { key: 'timeSpentSeconds', label: 'Tiempo (seg)' },
    { key: 'lastAccess', label: 'Último Acceso' }
  ];

  readonly progressFields: FormFieldConfig[] = [
    {
      key: 'enrollmentId', label: 'ID de Inscripción', type: 'number',
      icon: 'assignment_ind', validators: [Validators.required]
    },
    {
      key: 'pageId', label: 'ID de Página (Contenido)', type: 'number',
      icon: 'description', validators: [Validators.required]
    },
    {
      key: 'status', label: 'Estado', type: 'select',
      icon: 'flag', validators: [Validators.required],
      options: [
        { value: 'STARTED', label: 'Iniciado' },
        { value: 'COMPLETED', label: 'Completado' }
      ]
    },
    {
      key: 'timeSpentSeconds', label: 'Segundos Transcurridos', type: 'number',
      icon: 'timer', validators: [Validators.min(0)]
    },
    {
      key: 'motivationMessage', label: 'Mensaje de Motivación', type: 'textarea',
      icon: 'chat'
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadProgress();
    }
  }

  loadProgress(page: number = 0, size: number = 10): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.progressService.findAll(page, size).subscribe({
      next: (res) => {
        // res.content ahora es tratado como UserProgressDTO[]
        if (this.maintenance) this.maintenance.setData(res.content);
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar registros de progreso');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Nuevo Registro de Progreso', config: this.progressFields }
    });

    dialogRef.afterClosed().subscribe((result: UserProgressDTO) => {
      if (result) {
        this.progressService.save(result).subscribe({
          next: (saved) => { 
            // 🚀 Aprovechamos el campo que devuelve el backend
            this.showMsg(`✅ Registrado. Progreso de inscripción: ${saved.enrollmentProgress}%`); 
            this.loadProgress(); 
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al guardar')
        });
      }
    });
  }

  handleEdit(progress: UserProgressDTO): void {
    // 🛡️ Bloqueamos campos clave para mantener integridad
    const editConfig = this.progressFields.map(f => ({
      ...f,
      disabled: f.key === 'enrollmentId' || f.key === 'pageId'
    }));

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: true,
      data: { title: 'Editar Progreso', config: editConfig, item: progress }
    });

    dialogRef.afterClosed().subscribe((result: UserProgressDTO) => {
      if (result && progress.id) {
        this.progressService.update(progress.id, result).subscribe({
          next: (updated) => { 
            this.showMsg(`✅ Actualizado. Nuevo progreso total: ${updated.enrollmentProgress}%`); 
            this.loadProgress(); 
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(progress: UserProgressDTO): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'custom-confirm-panel',
      data: { 
        title: 'Eliminar Registro', 
        message: `¿Estás seguro de eliminar el registro de progreso ID #${progress.id}?`,
        icon: 'history_toggle_off',
        type: 'warn',
        color: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && progress.id) {
        this.progressService.deleteById(progress.id).subscribe({
          next: () => { 
            this.showMsg('✅ Registro eliminado correctamente'); 
            this.loadProgress(); 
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