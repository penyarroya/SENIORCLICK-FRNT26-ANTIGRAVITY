import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// Componentes Genéricos
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { PageService } from '../../../../features/services/maintinance/pages/page.service';
import { SubtopicService } from '../../../../features/services/maintinance/subtopics/subtopic.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios y Modelos

@Component({
  selector: 'app-pages-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './pages-maintenance.component.html',
  styleUrl: './pages-maintenance.component.scss'
})
export class PagesMaintenanceComponent implements OnInit {
  private readonly pageService = inject(PageService);
  private readonly subtopicService = inject(SubtopicService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly authService = inject(AuthService);
  private readonly sanitizer = inject(DomSanitizer);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  // Estado de la vista previa (se mantiene pero no se usará en el HTML actual)
  public selectedPagePreview: SafeHtml | null = null;

  private currentPage = 0;
  private pageSize = 10;
  private currentFilters: any = null;
  public totalElements: number = 0;

  //
  readonly pageColumns = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Título' },
    { key: 'format', label: 'Formato' },
    { key: 'subtopicId', label: 'ID Subtema' },
    // Si tu genérico no traduce booleanos, esto ayuda a la lectura:
    { key: 'activo', label: 'Estado' } 
  ];

  readonly pageFields: FormFieldConfig[] = [
    { 
      key: 'title', label: 'Título de la Página', type: 'text', 
      icon: 'description', validators: [Validators.required, Validators.maxLength(255)] 
    },
    { 
      key: 'format', label: 'Formato de Contenido', type: 'select', 
      icon: 'code', validators: [Validators.required],
      options: [
        { value: 'PLAIN_TEXT', label: 'Texto Plano' },
        { value: 'MARKDOWN', label: 'Markdown' },
        { value: 'HTML', label: 'HTML' }
      ]
    },
    { 
      key: 'content', label: 'Contenido', type: 'textarea', 
      icon: 'article', validators: [Validators.required] 
    },
    { 
      key: 'subtopicId', label: 'Subtema', type: 'select', 
      icon: 'account_tree', validators: [Validators.required], options: [] 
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

  //
  onRowSelect(page: any): void {
    if (page && page.id) {
      // Usamos la ruta absoluta completa empezando con '/'
      this.router.navigate(['/maintenance/pages/view', page.id]);
    }
  }

  private loadInitialData(): void {
    this.subtopicService.findAll(0, 200).subscribe({
      next: (res) => {
        const subtopicOpt = this.pageFields.find(f => f.key === 'subtopicId');
        if (subtopicOpt && res.content) {
          subtopicOpt.options = res.content.map((s: any) => ({ value: s.id, label: s.title }));
        }
      }
    });
    this.loadPages();
  }

  //
  loadPages(page: number = this.currentPage, size: number = this.pageSize): void {
    // 1. Verificación de plataforma (SSR safe)
    if (!isPlatformBrowser(this.platformId)) return;

    // 2. Sincronización de estado local
    this.currentPage = page;
    this.pageSize = size;

    // 3. Selección de flujo (Búsqueda vs Lista completa)
    const obs$ = this.currentFilters 
      ? this.pageService.search(this.currentFilters, page, size)
      : this.pageService.findAll(page, size);

    obs$.subscribe({
      next: (res) => {
        if (this.maintenance) {
          // 🚩 MEJORA CLAVE: Usamos el spread operator [...] 
          // Esto crea una nueva referencia en memoria, obligando a Angular 
          // y a la tabla de Material a redibujar el contenido actualizado.
          const data = res.content || [];
          this.maintenance.setData([...data]); 

          // Actualizamos el total para el paginador
          this.totalElements = res.totalElements || 0;
        }
      },
      error: (err) => {
        this.showMsg('❌ Error al cargar los datos');
        console.error(err);
      }
    });
  }

  onPageChange(event: any): void {
    const page = event.pageIndex ?? 0;
    const size = event.pageSize ?? 10;
    this.loadPages(page, size);
  }

  onSearch(filters: any): void {
    this.currentFilters = (filters && Object.keys(filters).length > 0) ? filters : null;
    this.currentPage = 0;
    this.loadPages();
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '800px',
      data: { title: 'Nueva Página', config: this.pageFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const userId = this.authService.getUserId();
        if (!userId) {
          this.showMsg('❌ Error: No se detectó una sesión activa.');
          return;
        }
        const payload = { ...result, authorId: userId };
        this.pageService.save(payload).subscribe({
          next: () => {
            this.showMsg('✅ Página creada con éxito');
            this.loadPages();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al guardar')
        });
      }
    });
  }

  handleEdit(page: any): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '1200px', // Aumentado de 800px a 1200px
      maxWidth: '95vw', // Evita que se salga en pantallas pequeñas
      data: { title: 'Editar Página', config: this.pageFields, item: page }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // 🚩 OBTENEMOS EL ID DEL USUARIO ACTUAL
        const userId = this.authService.getUserId();

        // 🚩 CONSTRUIMOS EL PAYLOAD COMPLETO
        const payload = { 
          ...result, 
          id: page.id,        // Aseguramos el ID de la página
          authorId: userId,   // Re-inyectamos el autor por si el backend lo requiere
          // Si el backend espera un objeto subtopic en lugar de solo el ID:
          // subtopic: { id: result.subtopicId } 
        }; 

        this.pageService.update(page.id, payload).subscribe({
          next: () => {
            this.showMsg('✅ Página actualizada correctamente');
            // Forzamos la recarga para ver los cambios en la tabla
            this.loadPages(this.currentPage, this.pageSize);
          },
          error: (err) => {
            console.error('Error al actualizar:', err);
            this.showMsg(err.error?.message || '❌ Error al actualizar');
          }
        });
      }
    });
  }

  handleDelete(page: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { title: 'Eliminar Página', message: `¿Estás seguro de eliminar "${page.title}"?` }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && page.id) {
        this.pageService.deleteById(page.id).subscribe({
          next: () => {
            this.showMsg('✅ Página eliminada');
            this.loadPages();
          }
        });
      }
    });
  }

  goBack(): void { this.router.navigate(['/maintenance']); }

  private showMsg(msg: string): void {
    this.snackBar.open(msg, 'OK', { duration: 3000 });
  }
}