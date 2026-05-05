import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * Interfaz para definir la estructura de los datos que recibe el diálogo.
 * Esto ayuda al autocompletado y evita errores de escritura.
 */
export interface ConfirmDialogData {
  title?: string;
  message: string;
  icon?: string;        // Ejemplo: 'report_problem', 'check_circle', 'info', 'delete'
  confirmText?: string; // Ejemplo: 'Sí, eliminar', 'Aceptar', 'Activar'
  cancelText?: string;  // Ejemplo: 'No, mantener', 'Cancelar'
  color?: string;       // 'primary', 'accent', 'warn'
  type?: string;        // 'warn', 'primary', 'success' (para clases CSS)
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss'
})
export class ConfirmDialogComponent {
  // Inyección moderna de la referencia del diálogo
  private dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
  
  /**
   * Recibimos los datos inyectados. 
   * Usamos la interfaz ConfirmDialogData para tener tipado fuerte.
   */
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  /**
   * Cierra el diálogo enviando la decisión del usuario.
   * @param result true para confirmar, false para cancelar.
   */
  onConfirm(result: boolean): void {
    this.dialogRef.close(result);
  }
}