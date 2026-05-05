import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

// Componentes Genéricos y Compartidos
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { InstitutionService } from '../../../../features/services/maintinance/institutions/institution.service';
import { ProjectService } from '../../../../features/services/maintinance/projects/project.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios y Modelos

@Component({
  selector: 'app-projects-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './projects-maintenance.component.html',
  styleUrl: './projects-maintenance.component.scss'
})
export class ProjectsMaintenanceComponent implements OnInit {

  private readonly projectService = inject(ProjectService);
  private readonly institutionService = inject(InstitutionService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly projectColumns = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Título' },
    { key: 'level', label: 'Nivel' },
    { key: 'institutionName', label: 'Institución' }, 
    { key: 'activo', label: 'Estado' }
  ];

  readonly projectFields: FormFieldConfig[] = [
    { key: 'title', label: 'Título del Proyecto', type: 'text', icon: 'title', validators: [Validators.required, Validators.maxLength(255)] },
    { key: 'description', label: 'Resumen / Descripción', type: 'text', icon: 'description', validators: [Validators.maxLength(5000)] },
    { 
      key: 'level', label: 'Nivel de Dificultad', type: 'select', icon: 'trending_up',
      options: [{value: 1, label: 'Básico'}, {value: 2, label: 'Intermedio'}, {value: 3, label: 'Avanzado'}] 
    },
    { key: 'institutionId', label: 'Institución', type: 'select', icon: 'account_balance', validators: [Validators.required], options: [] },
    { key: 'createdById', label: 'ID Creador', type: 'number', icon: 'person', validators: [Validators.required] },
    { 
      key: 'activo', label: 'Estado', type: 'select', icon: 'rule',
      options: [{value: true, label: 'Activo'}, {value: false, label: 'Inactivo'}] 
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInitialData();
    }
  }

  private loadInitialData(): void {
    // Cargamos instituciones para el selector del formulario
    this.institutionService.getAll().subscribe({
      next: (data) => {
        const instOption = this.projectFields.find(f => f.key === 'institutionId');
        if (instOption) {
          instOption.options = data.map((ins: any) => ({ 
            value: ins.id, 
            label: ins.activo ? ins.name : `${ins.name} (INACTIVA)` 
          }));
        }
      },
      error: () => console.error('Error al cargar instituciones para el selector')
    });

    this.loadProjects();
  }

  loadProjects(page: number = 0, size: number = 10): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.projectService.findAll(page, size).subscribe({
      next: (res) => {
        if (this.maintenance) {
          this.maintenance.setData(res.content);
        }
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar la lista de proyectos');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Nuevo Proyecto', config: this.projectFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.projectService.create(result).subscribe({
          next: () => {
            this.showMsg('✅ Proyecto creado');
            this.loadProjects();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear proyecto')
        });
      }
    });
  }

  handleEdit(project: any): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: true,
      data: { 
        title: 'Editar Proyecto', 
        config: this.projectFields, 
        item: project 
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const payload = { ...project, ...result };
        
        // 🚀 LIMPIEZA: El backend no espera el nombre de la institución en el JSON de actualización
        const { institutionName, ...dataToSend } = payload;

        this.projectService.update(project.id, dataToSend).subscribe({
          next: () => {
            this.showMsg('✅ Proyecto actualizado correctamente');
            this.loadProjects();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar proyecto')
        });
      }
    });
  }

  handleDelete(project: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '90%',
      maxWidth: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Eliminar Proyecto',
        message: `¿Estás seguro de eliminar el proyecto "${project.title}"? Esta acción no se puede deshacer.`,
        icon: 'delete',
        type: 'warn',
        color: 'warn',
        confirmText: 'SÍ, ELIMINAR',
        cancelText: 'CANCELAR'
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && project.id) {
        this.projectService.delete(project.id).subscribe({
          next: () => {
            this.showMsg('✅ Proyecto eliminado correctamente');
            this.loadProjects(); 
          },
          error: (err) => this.showMsg(err.error?.message || '❌ No se pudo eliminar el proyecto')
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