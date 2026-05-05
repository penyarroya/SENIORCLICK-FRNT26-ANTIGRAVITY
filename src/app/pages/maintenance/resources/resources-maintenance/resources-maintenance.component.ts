// import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser, CommonModule } from '@angular/common';
// import { Validators } from '@angular/forms';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
// import { Router } from '@angular/router';

// // Componentes Genéricos
// import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
// import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
// import { ConfirmDialogComponent } from '../../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// // Servicios
// import { FormFieldConfig } from '../../../../models/mantinace/generics/generic-form.model';
// import { ResourceService } from '../../../../services/maintinance/resources/resource.service';
// import { PageService } from '../../../../services/maintinance/pages/page.service';

// @Component({
//   selector: 'app-resources-maintenance',
//   standalone: true,
//   imports: [
//     CommonModule, 
//     GenericMaintenanceComponent, 
//     MatDialogModule, 
//     MatSnackBarModule
//   ],
//   templateUrl: './resources-maintenance.component.html',
//   styleUrl: './resources-maintenance.component.scss'
// })
// export class ResourcesMaintenanceComponent implements OnInit {

//   private readonly resourceService = inject(ResourceService);
//   private readonly pageService = inject(PageService);
//   private readonly dialog = inject(MatDialog);
//   private readonly snackBar = inject(MatSnackBar);
//   private readonly router = inject(Router);
//   private readonly platformId = inject(PLATFORM_ID);

//   @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

//   readonly resourceColumns = [
//     { key: 'id', label: 'ID' },
//     { key: 'title', label: 'Título' },
//     { key: 'type', label: 'Tipo' },
//     { key: 'order', label: 'Orden' },
//     { key: 'activo', label: 'Estado' }
//   ];

//   readonly resourceFields: FormFieldConfig[] = [
//     { 
//       key: 'title', label: 'Título del Recurso', type: 'text', 
//       icon: 'title', validators: [Validators.required] 
//     },
//     { 
//       key: 'type', label: 'Tipo de Recurso', type: 'select', 
//       icon: 'category', validators: [Validators.required],
//       options: [
//         { value: 'IMAGE', label: 'Imagen' },
//         { value: 'VIDEO', label: 'Vídeo' },
//         { value: 'PDF', label: 'Documento PDF' },
//         { value: 'LINK', label: 'Enlace Externo' }
//       ]
//     },
//     { 
//       key: 'url', label: 'URL / Enlace', type: 'text', 
//       icon: 'link', validators: [Validators.required] 
//     },
//     { 
//       key: 'pageId', label: 'Página Asociada', type: 'select', 
//       icon: 'description', validators: [Validators.required], options: [] 
//     },
//     { 
//       key: 'order', label: 'Orden de aparición', type: 'number', 
//       icon: 'reorder', validators: [Validators.min(0)] 
//     },
//     { 
//       key: 'activo', label: 'Estado', type: 'select', icon: 'rule',
//       options: [{ value: true, label: 'Activo' }, { value: false, label: 'Inactivo' }] 
//     }
//   ];

//   ngOnInit(): void {
//     if (isPlatformBrowser(this.platformId)) {
//       this.loadInitialData();
//     }
//   }

//   private loadInitialData(): void {
//     // Cargamos las páginas para que el selector del formulario tenga datos
//     this.pageService.findAll(0, 200).subscribe({
//       next: (res) => {
//         const pageOpt = this.resourceFields.find(f => f.key === 'pageId');
//         if (pageOpt && res.content) {
//           pageOpt.options = res.content.map((p: any) => ({ value: p.id, label: p.title }));
//         }
//       },
//       error: () => console.warn('No se pudieron cargar las páginas para el selector')
//     });

//     this.loadResources();
//   }

//   loadResources(page: number = 0, size: number = 10): void {
//     if (!isPlatformBrowser(this.platformId)) return;

//     this.resourceService.findAll(page, size).subscribe({
//       next: (res) => {
//         if (this.maintenance) this.maintenance.setData(res.content);
//       },
//       error: (err) => {
//         if (err.status !== 401) this.showMsg('❌ Error al cargar recursos');
//       }
//     });
//   }

//   handleCreate(): void {
//     const dialogRef = this.dialog.open(GenericFormComponent, {
//       width: '600px',
//       maxWidth: '95vw',
//       data: { title: 'Nuevo Recurso', config: this.resourceFields }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         this.resourceService.save(result).subscribe({
//           next: () => {
//             this.showMsg('✅ Recurso creado');
//             this.loadResources();
//           },
//           error: (err) => this.showMsg(err.error?.message || '❌ Error al crear recurso')
//         });
//       }
//     });
//   }

//   handleEdit(resource: any): void {
//     const dialogRef = this.dialog.open(GenericFormComponent, {
//       width: '600px',
//       maxWidth: '95vw',
//       data: { title: 'Editar Recurso', config: this.resourceFields, item: resource }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         this.resourceService.update(resource.id, result).subscribe({
//           next: () => {
//             this.showMsg('✅ Recurso actualizado');
//             this.loadResources();
//           },
//           error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
//         });
//       }
//     });
//   }

//   handleDelete(resource: any): void {
//     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//       width: '400px',
//       panelClass: 'custom-confirm-panel',
//       data: { 
//         title: 'Eliminar Recurso', 
//         message: `¿Estás seguro de eliminar "${resource.title}"?`,
//         icon: 'delete',
//         type: 'warn',
//         color: 'warn'
//       }
//     });

//     dialogRef.afterClosed().subscribe(confirmed => {
//       if (confirmed && resource.id) {
//         this.resourceService.deleteById(resource.id).subscribe({
//           next: () => {
//             this.showMsg('✅ Recurso eliminado');
//             this.loadResources();
//           },
//           error: (err) => this.showMsg(err.error?.message || '❌ Error al eliminar')
//         });
//       }
//     });
//   }

//   goBack(): void { this.router.navigate(['/maintenance']); }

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

// Componentes Genéricos
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { ResourceService } from '../../../../features/services/maintinance/resources/resource.service';
import { PageService } from '../../../../features/services/maintinance/pages/page.service';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios y Modelos

@Component({
  selector: 'app-resources-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './resources-maintenance.component.html',
  styleUrl: './resources-maintenance.component.scss'
})
export class ResourcesMaintenanceComponent implements OnInit {

  private readonly resourceService = inject(ResourceService);
  private readonly pageService = inject(PageService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  // Control de estado para paginación y filtros
  public totalElements = 0;
  private currentPage = 0;
  private pageSize = 10;
  private currentFilters: any = null;

  readonly resourceColumns = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Título' },
    { key: 'type', label: 'Tipo' },
    { key: 'order', label: 'Orden' },
    { key: 'activo', label: 'Estado' }
  ];

  readonly resourceFields: FormFieldConfig[] = [
    { 
      key: 'title', label: 'Título del Recurso', type: 'text', 
      icon: 'title', validators: [Validators.required] 
    },
    { 
      key: 'type', label: 'Tipo de Recurso', type: 'select', 
      icon: 'category', validators: [Validators.required],
      options: [
        { value: 'IMAGE', label: 'Imagen' },
        { value: 'VIDEO', label: 'Vídeo' },
        { value: 'PDF', label: 'Documento PDF' },
        { value: 'LINK', label: 'Enlace Externo' }
      ]
    },
    { 
      key: 'url', label: 'URL / Ruta del archivo', type: 'text', 
      icon: 'link', validators: [Validators.required] 
    },
    { 
      key: 'pageId', label: 'Página Asociada', type: 'select', 
      icon: 'description', validators: [Validators.required], options: [] 
    },
    { 
      key: 'order', label: 'Orden de aparición', type: 'number', 
      icon: 'reorder', validators: [Validators.min(0)] 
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

  private loadInitialData(): void {
    // Cargamos las páginas (aumentamos el size a 500 para asegurar que aparezcan todas en el select)
    this.pageService.findAll(0, 500).subscribe({
      next: (res) => {
        const pageOpt = this.resourceFields.find(f => f.key === 'pageId');
        if (pageOpt && res.content) {
          pageOpt.options = res.content.map((p: any) => ({ 
            value: p.id, 
            label: `[ID: ${p.id}] ${p.title}` 
          }));
        }
      }
    });
    this.loadResources();
  }

  loadResources(page: number = this.currentPage, size: number = this.pageSize): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.currentPage = page;
    this.pageSize = size;

    const obs$ = this.currentFilters 
      ? this.resourceService.search(this.currentFilters, page, size)
      : this.resourceService.findAll(page, size);

    obs$.subscribe({
      next: (res) => {
        if (this.maintenance) {
          this.maintenance.setData([...(res.content || [])]);
          this.totalElements = res.totalElements || 0;
        }
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar recursos');
      }
    });
  }

  // Configuración común para los diálogos
  private getDialogConfig(data: any) {
    return {
      width: '800px',
      maxWidth: '95vw',
      data: data
    };
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, this.getDialogConfig({ 
      title: 'Nuevo Recurso', 
      config: this.resourceFields 
    }));

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.resourceService.save(result).subscribe({
          next: () => {
            this.showMsg('✅ Recurso creado');
            this.loadResources();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al crear')
        });
      }
    });
  }

  handleEdit(resource: any): void {
    const dialogRef = this.dialog.open(GenericFormComponent, this.getDialogConfig({ 
      title: 'Editar Recurso', 
      config: this.resourceFields, 
      item: resource 
    }));

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.resourceService.update(resource.id, result).subscribe({
          next: () => {
            this.showMsg('✅ Recurso actualizado');
            this.loadResources();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(resource: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { 
        title: 'Eliminar Recurso', 
        message: `¿Estás seguro de eliminar "${resource.title}"?`,
        type: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && resource.id) {
        this.resourceService.deleteById(resource.id).subscribe({
          next: () => {
            this.showMsg('✅ Recurso eliminado');
            this.loadResources();
          }
        });
      }
    });
  }

  // handleView(resource: any): void {
  //   this.dialog.open(ResourcesViewerComponent, {
  //     width: '850px',
  //     maxWidth: '95vw',
  //     data: { resource: resource }
  //   });
  // }

  // Busca este método en tu archivo y déjalo así:
  // handleView(resource: any): void {
  //   this.dialog.open(ResourcesViewerComponent, {
  //     width: '850px',
  //     maxWidth: '95vw',
  //     data: { resource: resource },
  //     panelClass: 'preview-dialog', // <--- ESTA ES LA LLAVE. Une el TS con el CSS Global
  //     autoFocus: false
  //   });
  // }

  handleView(resource: any): void {
  // Navegamos a la nueva ruta dinámica que creaste en el router
  // Esto cargará el ResourcesViewerComponent a pantalla completa dentro del layout
  this.router.navigate(['/maintenance/resources/view', resource.id]);
}

  // Eventos de la tabla genérica
  onPageChange(event: any): void {
    this.loadResources(event.pageIndex, event.pageSize);
  }

  onSearch(filters: any): void {
    this.currentFilters = filters;
    this.loadResources(0);
  }

  goBack(): void { this.router.navigate(['/maintenance']); }

  private showMsg(msg: string): void {
    this.snackBar.open(msg, 'OK', { duration: 3000 });
  }
}