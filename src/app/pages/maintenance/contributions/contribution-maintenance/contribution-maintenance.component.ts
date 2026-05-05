import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

// Componentes Genéricos y de Diálogo
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { ContributionService } from '../../../../features/services/maintinance/contributions/contributions.service';
import { PageService } from '../../../../features/services/maintinance/pages/page.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Modelos y Servicios

@Component({
  selector: 'app-contributions-maintenance',
  standalone: true,
  imports: [CommonModule, GenericMaintenanceComponent, MatDialogModule, MatSnackBarModule],
  templateUrl: './contribution-maintenance.component.html',
  styleUrl: './contribution-maintenance.component.scss',
})
export class ContributionsMaintenanceComponent implements OnInit {
//
  private authService = inject(AuthService);  
  private readonly contributionService = inject(ContributionService);
  private readonly pageService = inject(PageService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly contributionColumns = [
    { key: 'id', label: 'ID' },
    { key: 'content', label: 'Contenido' },
    { key: 'authorName', label: 'Autor' },
    { key: 'activo', label: 'Estado' },
    { key: 'createdAt', label: 'Fecha' }
  ];

  readonly contributionFields: FormFieldConfig[] = [
    { 
      key: 'authorName', label: 'Autor', type: 'text', 
      icon: 'person', disabled: true // Solo lectura
    },
    { 
      key: 'content', label: 'Contenido', type: 'textarea', 
      icon: 'article', validators: [Validators.required, Validators.maxLength(10000)] 
    },
    { 
      key: 'pageId', label: 'Página', type: 'select', 
      icon: 'description', validators: [Validators.required], options: [] 
    },
    {
      key: 'activo', label: '¿Publicar ahora?', type: 'select',
      icon: 'visibility', 
      value: true, // Valor inicial por defecto
      options: [{ value: true, label: 'Sí, activo' }, { value: false, label: 'No, guardado como borrador' }]
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInitialData();
    }
  }

  private loadInitialData(): void {
    this.pageService.findAll(0, 500).subscribe({
      next: (res) => {
        const pageOpt = this.contributionFields.find(f => f.key === 'pageId');
        if (pageOpt && res.content) {
          pageOpt.options = res.content.map((p: any) => ({ value: p.id, label: p.title }));
        }
      },
      error: () => console.warn('Error al cargar selectores')
    });
    this.loadContributions();
  }

  private mapDataForTable(content: any[]): any[] {
    return content.map(c => ({
      ...c,
      originalActivo: c.activo, 
      // Esto asume que tu GenericMaintenance puede renderizar HTML o emojis
      activo: c.activo ? '✅ Activo' : '❌ Inactivo', 
      authorName: c.authorName || 'Sin autor', // Evita celdas vacías
      createdAt: c.createdAt ? new Date(c.createdAt).toLocaleString() : '---'
    }));
  }

  //
  loadContributions(page: number = 0, size: number = 10): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    this.contributionService.findAll(page, size).subscribe({
      next: (res) => {
        // Si res.content no existe, usamos res directamente (asumiendo que es un array)
        const dataArray = res && res.content ? res.content : res;
        
        if (Array.isArray(dataArray)) {
          this.maintenance?.setData(this.mapDataForTable(dataArray));
        } else {
          console.warn('La respuesta no es un array:', res);
        }
      },
      error: (err) => err.status !== 401 && this.showMsg('❌ Error al cargar')
    });
  }

  handleSearch(filters: any): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.contributionService.search(filters, 0, 10).subscribe({
      next: (res) => {
        this.maintenance?.setData(this.mapDataForTable(res.content));
        this.showMsg(`🔎 Encontrados ${res.totalElements} resultados`);
      },
      error: () => this.showMsg('❌ Error en la búsqueda')
    });
  }


  handleCreate(): void {
    // 1. Obtenemos los datos del Signal a través de los métodos del servicio
    const currentUserName = this.authService.getUserName(); 
    const currentUserId = this.authService.getUserId();

    // 2. Pre-rellenamos el campo del autor en la configuración
    const authorField = this.contributionFields.find(f => f.key === 'authorName');
    if (authorField) {
      authorField.value = currentUserName;
    }

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '700px',
      data: { 
        title: 'Nueva Contribución', 
        config: this.contributionFields 
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (!currentUserId) {
          this.showMsg('❌ Error: No hay sesión activa.');
          return;
        }

        // 3. CONSTRUCCIÓN DEL PAYLOAD PARA EL MICROSERVICIO
        const payload: any = {
          content: result.content,
          pageId: Number(result.pageId),
          userId: currentUserId, // ID numérico que obtuvimos del servicio
          activo: result.activo === true || result.activo === 'true' // Conversión segura a boolean
        };

        this.contributionService.save(payload).subscribe({
          next: () => {
            this.showMsg('✅ Contribución creada correctamente');
            this.loadContributions();
          },
          error: (err) => {
            console.error(err);
            this.showMsg('❌ Error al guardar en el servidor');
          }
        });
      }
    });
  }

  //
  handleEdit(contribution: any): void {
    // 1. Preparamos el item para el formulario (recuperamos el booleano original)
    const itemToEdit = { ...contribution, activo: contribution.originalActivo };

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '700px',
      data: { title: 'Editar Contribución', config: this.contributionFields, item: itemToEdit }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && isPlatformBrowser(this.platformId)) {
        // 2. Payload completo para la actualización
        const updatePayload = {
          content: result.content,
          pageId: Number(result.pageId),
          userId: Number(contribution.userId),
          activo: result.activo === true || result.activo === 'true' // IMPORTANTE: Incluir el cambio de estado
        };

        this.contributionService.update(contribution.id, updatePayload).subscribe({
          next: () => {
            this.showMsg('✅ Actualizada correctamente');
            this.loadContributions(); // Recargar tabla
          },
          error: (err) => this.showMsg('❌ Error al actualizar')
        });
      }
    });
  }

  //
  handleDelete(contribution: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { title: 'Eliminar', message: `¿Eliminar contribución #${contribution.id}?` }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && contribution.id) {
        this.contributionService.deleteById(contribution.id).subscribe({
          next: () => {
            this.showMsg('✅ Eliminado correctamente');
            this.loadContributions();
          },
          error: () => this.showMsg('❌ No se pudo eliminar')
        });
      }
    });
  }

  goBack(): void { this.router.navigate(['/maintenance']); }

  private showMsg(msg: string): void { 
    if (isPlatformBrowser(this.platformId)) {
      this.snackBar.open(msg, 'OK', { duration: 3000 }); 
    }
  }
}