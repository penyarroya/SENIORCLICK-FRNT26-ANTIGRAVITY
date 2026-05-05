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
import { SubtopicService } from '../../../../features/services/maintinance/subtopics/subtopic.service';
import { TopicService } from '../../../../features/services/maintinance/topics/topic.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios y Modelos

@Component({
  selector: 'app-subtopics-maintenance',
  standalone: true,
  imports: [
    CommonModule,
    GenericMaintenanceComponent,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './subtopics-maintenance.component.html',
  styleUrl: './subtopics-maintenance.component.scss'
})
export class SubtopicsMaintenanceComponent implements OnInit {
  private readonly subtopicService = inject(SubtopicService);
  private readonly topicService = inject(TopicService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  isTopicsReady = false;

  readonly subtopicColumns = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Subtema' },
    { key: 'topicTitle', label: 'Tema Padre' },
    { key: 'activo', label: 'Estado' }
  ];

  readonly subtopicFields: FormFieldConfig[] = [
    {
      key: 'title', label: 'Título del Subtema', type: 'text',
      icon: 'subtitles', validators: [Validators.required, Validators.maxLength(255)]
    },
    {
      key: 'topicId', label: 'Tema Superior', type: 'select',
      icon: 'topic', validators: [Validators.required], options: []
    },
    {
      key: 'activo', label: 'Estado', type: 'select', icon: 'rule',
      options: [{ value: true, label: 'Activo' }, { value: false, label: 'Inactivo' }]
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInitialData();
    }
  }

  /**
   * Carga inicial de datos para el formulario y la tabla
   */
  private loadInitialData(): void {
    // 1. Cargamos los Topics para el selector del formulario
    this.topicService.findAll(0, 500).subscribe({
      next: (res) => {
        const topics = res.content || [];
        const field = this.subtopicFields.find(f => f.key === 'topicId');

        if (field) {
          // Mapeamos los topics a opciones del select y evitamos ts(18048) con inicialización
          field.options = topics.map((t: any) => ({
            value: t.id,
            label: t.title
          }));

          this.isTopicsReady = true;
          console.log('✅ Selector de temas cargado con', field.options?.length, 'opciones');
        }
      },
      error: (err) => {
        console.error('❌ Error al cargar topics:', err);
        this.isTopicsReady = false;
      }
    });

    // 2. Cargamos los datos de la tabla
    this.loadSubtopics();
  }

  loadSubtopics(page: number = 0, size: number = 10): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.subtopicService.findAll(page, size).subscribe({
      next: (res) => {
        if (this.maintenance) this.maintenance.setData(res.content);
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar subtemas');
      }
    });
  }

  /**
   * Manejadores de eventos de la tabla
   */
  handleCreate(): void {
    if (!this.isTopicsReady) {
      this.showMsg('⚠️ Cargando temas padre... reintente en un segundo');
      return;
    }

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: {
        title: 'Nuevo Subtema',
        config: [...this.subtopicFields] // Nueva referencia para asegurar reactividad
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.subtopicService.save(result).subscribe({
          next: () => {
            this.showMsg('✅ Subtema creado');
            this.loadSubtopics();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear subtema')
        });
      }
    });
  }

  handleEdit(subtopic: any): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: {
        title: 'Editar Subtema',
        config: [...this.subtopicFields], // Nueva referencia
        item: subtopic
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.subtopicService.update(subtopic.id, result).subscribe({
          next: () => {
            this.showMsg('✅ Subtema actualizado');
            this.loadSubtopics();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(subtopic: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Eliminar Subtema',
        message: `¿Estás seguro de eliminar el subtema "${subtopic.title}"?`,
        icon: 'delete',
        type: 'warn',
        color: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && subtopic.id) {
        this.subtopicService.deleteById(subtopic.id).subscribe({
          next: () => {
            this.showMsg('✅ Subtema eliminado');
            this.loadSubtopics();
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