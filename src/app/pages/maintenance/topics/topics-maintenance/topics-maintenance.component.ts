import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { CollectionService } from '../../../../features/services/maintinance/collections/collection.service';
import { TopicService } from '../../../../features/services/maintinance/topics/topic.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-topics-maintenance',
  standalone: true,
  imports: [CommonModule, GenericMaintenanceComponent, MatDialogModule, MatSnackBarModule],
  templateUrl: './topics-maintenance.component.html',
  styleUrl: './topics-maintenance.component.scss'
})
export class TopicsMaintenanceComponent implements OnInit {
  
  private readonly topicService = inject(TopicService);
  private readonly collectionService = inject(CollectionService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly topicColumns = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Tema' },
    { key: 'collectionName', label: 'Colección' },
    { key: 'activo', label: 'Estado' }
  ];

  readonly topicFields: FormFieldConfig[] = [
    { 
      key: 'title', label: 'Título del Tema', type: 'text', 
      icon: 'topic', validators: [Validators.required, Validators.maxLength(255)] 
    },
    { 
      key: 'collectionId', label: 'Colección Padre', type: 'select', 
      icon: 'collections_bookmark', validators: [Validators.required], options: [] 
    },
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
    // 1. Cargar colecciones para el select
    this.collectionService.findAll(0, 100).subscribe({
      next: (res) => {
        const colOption = this.topicFields.find(f => f.key === 'collectionId');
        if (colOption && res.content) {
          // Mapeamos asegurando que si la colección es inactiva, se indique visualmente
          colOption.options = res.content.map((c: any) => ({ 
            value: c.id, 
            label: c.activo ? c.name : `${c.name} (INACTIVA)` 
          }));
        }
      },
      error: () => console.warn('Error al cargar colecciones para el selector')
    });

    this.loadTopics();
  }

  loadTopics(page: number = 0, size: number = 10): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.topicService.findAll(page, size).subscribe({
      next: (res) => {
        if (this.maintenance) {
          this.maintenance.setData(res.content);
        }
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar temas');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Nuevo Tema', config: this.topicFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.topicService.save(result).subscribe({
          next: () => { 
            this.showMsg('✅ Tema creado'); 
            this.loadTopics(); 
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear')
        });
      }
    });
  }

  handleEdit(topic: any): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Editar Tema', config: this.topicFields, item: topic }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Combinamos para no perder campos que no están en el formulario si fuera necesario
        this.topicService.update(topic.id, { ...topic, ...result }).subscribe({
          next: () => { 
            this.showMsg('✅ Tema actualizado'); 
            this.loadTopics(); 
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(topic: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'custom-confirm-panel',
      data: { 
        title: 'Eliminar Tema', 
        message: `¿Estás seguro de eliminar "${topic.title}"?`,
        icon: 'delete',
        type: 'warn',
        color: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && topic.id) {
        this.topicService.deleteById(topic.id).subscribe({
          next: () => { 
            this.showMsg('✅ Tema eliminado'); 
            this.loadTopics(); 
          },
          error: (err) => this.showMsg(err.error?.message || '❌ No se pudo eliminar el tema')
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