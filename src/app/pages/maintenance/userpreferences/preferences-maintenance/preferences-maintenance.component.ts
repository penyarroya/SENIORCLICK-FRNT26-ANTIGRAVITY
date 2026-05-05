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
import { ConfirmDialogComponent } from '../../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';
import { UserPreferenceService } from '../../../../features/services/maintinance/userpreference/user-preference.service';

// Servicios y Modelos

@Component({
  selector: 'app-preferences-maintenance',
  standalone: true,
  imports: [
    CommonModule, 
    GenericMaintenanceComponent, 
    MatDialogModule, 
    MatSnackBarModule
  ],
  templateUrl: './preferences-maintenance.component.html',
  styleUrl: './preferences-maintenance.component.scss'
})
export class PreferencesMaintenanceComponent implements OnInit {
  
  private readonly prefService = inject(UserPreferenceService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('maintenanceTable') maintenance!: GenericMaintenanceComponent;

  readonly prefColumns = [
    { key: 'userId', label: 'ID Usuario' },
    { key: 'theme', label: 'Tema' },
    { key: 'lastPage', label: 'Ruta Inicio' },
    { key: 'selectedInstitutionId', label: 'Inst. ID' }
  ];

  readonly prefFields: FormFieldConfig[] = [
    { 
      key: 'userId', label: 'ID Usuario', type: 'number', icon: 'fingerprint',
      validators: [Validators.required] 
    },
    { 
      key: 'theme', label: 'Tema Visual', type: 'select', icon: 'palette',
      options: [
        { value: 'LIGHT', label: 'Claro' },
        { value: 'DARK', label: 'Oscuro' }
      ],
      validators: [Validators.required]
    },
    { 
      key: 'selectedInstitutionId', label: 'ID Institución', type: 'number', icon: 'account_balance',
      validators: [Validators.min(0)] 
    },
    { 
      key: 'lastPage', label: 'Ruta de Inicio', type: 'text', icon: 'home',
      validators: [Validators.maxLength(255)] 
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadPreferences();
    }
  }

  loadPreferences(): void {
    // Nota: Si tu backend no tiene un 'findAll' para preferencias,
    // este método deberá adaptarse al endpoint administrativo disponible.
    if (!isPlatformBrowser(this.platformId)) return;

    this.prefService.findAll().subscribe({
      next: (data) => {
        if (this.maintenance) this.maintenance.setData(data);
      },
      error: (err) => {
        if (err.status !== 401) this.showMsg('❌ Error al cargar preferencias');
      }
    });
  }

  handleCreate(): void {
    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { title: 'Registrar Preferencias', config: this.prefFields }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.prefService.save(result).subscribe({
          next: () => {
            this.showMsg('✅ Preferencias guardadas');
            this.loadPreferences();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al guardar')
        });
      }
    });
  }

  handleEdit(pref: any): void {
    // 🛡️ Al editar, el userId suele ser la PK, por lo que lo marcamos como deshabilitado
    const editConfig = this.prefFields.map(f => ({
      ...f,
      disabled: f.key === 'userId'
    }));

    const dialogRef = this.dialog.open(GenericFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: true,
      data: { title: 'Editar Preferencias', config: editConfig, item: pref }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Combinamos el userId original con los cambios del formulario
        const payload = { ...result, userId: pref.userId };
        
        this.prefService.save(payload).subscribe({
          next: () => {
            this.showMsg('✅ Preferencias actualizadas');
            this.loadPreferences();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al actualizar')
        });
      }
    });
  }

  handleDelete(pref: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'custom-confirm-panel',
      data: {
        title: 'Resetear Preferencias',
        message: `¿Deseas volver a los valores por defecto para el usuario ${pref.userId}?`,
        icon: 'restart_alt',
        type: 'warn',
        color: 'warn',
        confirmText: 'SÍ, RESETEAR'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.prefService.reset(pref.userId).subscribe({
          next: () => {
            this.showMsg('✅ Preferencias reseteadas');
            this.loadPreferences();
          },
          error: (err) => this.showMsg(err.error?.message || '❌ Error al resetear')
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