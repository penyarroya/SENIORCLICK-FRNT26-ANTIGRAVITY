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
import { ProjectService } from '../../../../features/services/maintinance/projects/project.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-collections-maintenance',
  standalone: true,
  imports: [CommonModule, GenericMaintenanceComponent, MatDialogModule, MatSnackBarModule],
  templateUrl: './collections-maintenance.component.html',
  styleUrl: './collections-maintenance.component.scss'
})
export class CollectionsMaintenanceComponent implements OnInit {
  
  private readonly collectionService = inject(CollectionService);
  private readonly projectService = inject(ProjectService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly collectionColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Colección' },
    { key: 'projectName', label: 'Proyecto' },
    { key: 'activo', label: 'Estado' }
  ];

  readonly collectionFields: FormFieldConfig[] = [
    { 
      key: 'name', label: 'Nombre de la Colección', type: 'text', 
      icon: 'collections_bookmark', validators: [Validators.required, Validators.maxLength(255)] 
    },
    { 
      key: 'projectId', label: 'Proyecto', type: 'select', 
      icon: 'folder', validators: [Validators.required], options: [] 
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
    this.projectService.findAll(0, 200).subscribe({
      next: (res) => {
        const projOption = this.collectionFields.find(f => f.key === 'projectId');
        if (projOption && res.content) {
          projOption.options = res.content.map((p: any) => ({ value: p.id, label: p.title }));
        }
      }
    });
    this.loadCollections();
  }

  loadCollections(page: number = 0, size: number = 10): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.collectionService.findAll(page, size).subscribe({
      next: (res) => {
        if (this.maintenance) this.maintenance.setData(res.content);
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar colecciones');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px', maxWidth: '95vw',
      data: { title: 'Nueva Colección', config: this.collectionFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.collectionService.save(result).subscribe({
          next: () => {
            this.showMsg('✅ Colección creada correctamente');
            this.loadCollections();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear la colección')
        });
      }
    });
  }

  handleEdit(collection: any): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px', maxWidth: '95vw',
      data: { title: 'Editar Colección', config: this.collectionFields, item: collection }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.collectionService.update(collection.id, result).subscribe({
          next: () => {
            this.showMsg('✅ Colección actualizada');
            this.loadCollections();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(collection: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { title: 'Eliminar Colección', message: `¿Eliminar "${collection.name}"?` }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && collection.id) {
        this.collectionService.deleteById(collection.id).subscribe({
          next: () => {
            this.showMsg('✅ Colección eliminada');
            this.loadCollections();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ No se pudo eliminar')
        });
      }
    });
  }

  goBack(): void { this.router.navigate(['/maintenance']); }
  private showMsg(msg: string): void { this.snackBar.open(msg, 'OK', { duration: 3000 }); }
}