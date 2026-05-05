import { Component, inject, OnInit, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

// Componentes Genéricos
import { GenericMaintenanceComponent } from '../../generic-maintenance/generic-maintenance.component';
import { GenericFormComponent } from '../../forms/generic-form/generic-form.component';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { FormFieldConfig } from '../../../../features/models/mantinace/generics/generic-form.model';
import { CommentService } from '../../../../features/services/maintinance/comments/comment.service';
import { PageService } from '../../../../features/services/maintinance/pages/page.service';
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Modelos y Servicios

@Component({
  selector: 'app-comments-maintenance',
  standalone: true,
  imports: [CommonModule, GenericMaintenanceComponent, MatDialogModule, MatSnackBarModule],
  templateUrl: './comments-maintenance.component.html',
  styleUrl: './comments-maintenance.component.scss'
})
export class CommentsMaintenanceComponent implements OnInit {
//
  private readonly commentService = inject(CommentService);
  private readonly authService = inject(AuthService);
  private readonly pageService = inject(PageService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  // readonly commentColumns = [
  //   { key: 'id', label: 'ID' },
  //   { key: 'content', label: 'Comentario' },
  //   { key: 'resolved', label: 'Estado' },
  //   { key: 'createdAt', label: 'Fecha' },
  //   // { key: 'userId', label: 'Usuario ID' }
  // ];

  readonly commentColumns = [
    { key: 'id', label: 'ID' },
    { key: 'content', label: 'Comentario' },
    { key: 'authorName', label: 'Autor' }, // 👈 ¡Usa este campo de tu DTO!
    { key: 'resolved', label: 'Estado' },
    { key: 'createdAt', label: 'Fecha' }
  ];

  readonly commentFields: FormFieldConfig[] = [
    { 
      key: 'content', label: 'Contenido del Comentario', type: 'textarea', 
      icon: 'comment', validators: [Validators.required, Validators.maxLength(5000)] 
    },
    { 
      key: 'pageId', label: 'Página', type: 'select', 
      icon: 'description', validators: [Validators.required], options: [] 
    },
    {
      key: 'userId', label: 'ID de Usuario', type: 'number',
      icon: 'person', validators: [Validators.required]
    },
    {
      key: 'resolved', label: 'Estado', type: 'select', icon: 'check_circle',
      options: [{value: true, label: 'Resuelto'}, {value: false, label: 'Pendiente'}]
    },
    {
      key: 'parentId', label: 'ID Comentario Padre (Opcional)', type: 'number',
      icon: 'account_tree', validators: []
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInitialData();
    }
  }

  private loadInitialData(): void {
    // Cargar Páginas para el selector del formulario
    this.pageService.findAll(0, 500).subscribe({
      next: (res) => {
        const pageOpt = this.commentFields.find(f => f.key === 'pageId');
        if (pageOpt && res.content) {
          pageOpt.options = res.content.map((p: any) => ({ value: p.id, label: p.title }));
        }
      }
    });
    this.loadComments();
  }

  loadComments(page: number = 0, size: number = 10): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.commentService.findAll(page, size).subscribe({
      next: (res) => {
        if (this.maintenance) this.maintenance.setData(res.content);
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar comentarios');
      }
    });
  }

  // handleCreate(): void {
  //   const dialogRef = this.dialog.open(GenericFormComponent, {
  //     width: '600px', maxWidth: '95vw',
  //     data: { title: 'Nuevo Comentario', config: this.commentFields }
  //   });

  //   dialogRef.afterClosed().subscribe(result => {
  //     if (result) {
  //       this.commentService.save(result).subscribe({
  //         next: () => {
  //           this.showMsg('✅ Comentario guardado');
  //           this.loadComments();
  //         },
  //         error: (err) => this.showMsg(err.error?.message || '❌ Error al guardar')
  //       });
  //     }
  //   });
  // }


  handleCreate(): void {
  const dialogRef = this.dialog.open(GenericFormComponent, {
    width: '600px',
    maxWidth: '95vw',
    // Filtramos el userId para que el usuario no tenga que escribirlo
    data: { 
      title: 'Nuevo Comentario', 
      config: this.commentFields.filter(f => f.key !== 'userId') 
    }
  });

  dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // USAMOS EL MÉTODO QUE YA EXISTE EN TU AUTH SERVICE
        const loggedUserId = this.authService.getUserId();

        if (!loggedUserId) {
          this.showMsg('❌ Error: Debes estar logueado para comentar');
          return;
        }

        const payload = { 
          ...result, 
          userId: loggedUserId 
        };

        this.commentService.save(payload).subscribe({
          next: () => {
            this.showMsg('✅ Comentario guardado');
            this.loadComments();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al guardar')
        });
      }
    });
  }

  // handleEdit(comment: any): void {
  //   const dialogRef = this.dialog.open(GenericFormComponent, {
  //     width: '600px', maxWidth: '95vw',
  //     data: { title: 'Editar Comentario', config: this.commentFields, item: comment }
  //   });

  //   dialogRef.afterClosed().subscribe(result => {
  //     if (result) {
  //       this.commentService.update(comment.id, result).subscribe({
  //         next: () => {
  //           this.showMsg('✅ Comentario actualizado');
  //           this.loadComments();
  //         },
  //         error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
  //       });
  //     }
  //   });
  // }

  handleEdit(comment: any): void {
  const dialogRef = this.dialog.open(GenericFormComponent, {
    width: '600px',
    maxWidth: '95vw',
    data: { 
      title: 'Editar Comentario', 
      // Filtramos userId para que no sea editable, pero el objeto 'comment' 
      // sigue teniendo el valor original para el formulario
      config: this.commentFields.filter(f => f.key !== 'userId'), 
      item: comment 
    }
  });

  dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Combinamos el comentario original con los cambios del formulario
        // Esto asegura que campos como 'userId' o 'createdAt' no se pierdan 
        // si tu DTO los requiere en el PUT.
        const payload = { 
          ...comment, 
          ...result 
        };

        this.commentService.update(comment.id, payload).subscribe({
          next: () => {
            this.showMsg('✅ Comentario actualizado');
            this.loadComments(); // Recargamos la tabla
          },
          error: (err) => {
            console.error(err);
            this.showMsg(err.error?.message || '❌ Error al actualizar el comentario');
          }
        });
      }
    });
  }

  handleDelete(comment: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { title: 'Eliminar', message: '¿Estás seguro de eliminar este comentario?' }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed && comment.id) {
        this.commentService.deleteById(comment.id).subscribe({
          next: () => {
            this.showMsg('✅ Comentario eliminado');
            this.loadComments();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al eliminar')
        });
      }
    });
  }

  goBack(): void { this.router.navigate(['/maintenance']); }

  private showMsg(msg: string): void {
    this.snackBar.open(msg, 'OK', { duration: 3000 });
  }
}