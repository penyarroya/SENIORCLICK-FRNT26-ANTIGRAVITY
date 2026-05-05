import { Component, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MaterialModules } from '../../../shared/materials/material.collection';

@Component({
  selector: 'app-maintenance-welcome',
  standalone: true,
  imports: [CommonModule, ...MaterialModules],
  templateUrl: './maintenance-welcome.component.html',
  styleUrl: './maintenance-welcome.component.scss',
})
export class MaintenanceWelcomeComponent {
  
  private readonly platformId = inject(PLATFORM_ID);

  // Ejemplo de cómo podrías manejar animaciones o datos iniciales solo en el cliente
  isLoaded = false;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      // Aquí podrías disparar una pequeña animación de entrada
      this.isLoaded = true;
    }
  }

  /**
   * Si en el futuro quieres mostrar tarjetas con totales, 
   * podrías inyectar aquí un "DashboardService" y cargarlos 
   * dentro de un check de isPlatformBrowser.
   */
}