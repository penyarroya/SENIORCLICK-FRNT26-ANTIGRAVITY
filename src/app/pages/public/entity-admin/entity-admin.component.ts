import { Component, inject, signal, Signal, OnInit, OnDestroy, computed } from '@angular/core';
import { RouterOutlet, RouterLink, Router, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map, shareReplay } from 'rxjs/operators';
import { AuthService } from '../../../core/auth/services/auth.service';
import { MenuItem } from '../../../features/models/menus/menuItem.models';
import { MenuMaintenanceService } from '../../../features/services/menus/menu-maintenance.service';
import { MaterialModules } from '../../../shared/materials/material.collection';
import { ThemeService } from '../../../features/services/Themes/theme.service';

// Importaciones de servicios y modelos

@Component({
  selector: 'app-entity-admin',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterLink, 
    RouterLinkActive,
    ...MaterialModules
  ],
  templateUrl: './entity-admin.component.html',
  styleUrl: './entity-admin.component.scss',
})
export class EntityAdminComponent implements OnInit {
  // Inyección de servicios igual que en tu código de referencia
  private readonly menuService = inject(MenuMaintenanceService); 
  private readonly themeService = inject(ThemeService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly breakpointObserver = inject(BreakpointObserver);

   // Signals y propiedades
   readonly currentYear = new Date().getFullYear();
   readonly isDark = computed(() => this.themeService.darkMode());
   readonly currentUser = this.authService.currentUser;

  // Signal para el menú dinámico (igual que en InitPageComponent)
  menuData = signal<MenuItem[]>([]);

  // Responsividad
  isHandset$ = this.breakpointObserver.observe(Breakpoints.Handset)
    .pipe(
      map(result => result.matches),
      shareReplay()
    );

  ngOnInit(): void {
    // Carga del Menú desde el servicio (idéntico a tu referencia)
    this.menuService.getMenuConfig().subscribe({
      next: (data) => {
        // Asumiendo que el JSON devuelto es un array de MenuItem
        this.menuData.set(data);
      },
      error: (err) => console.error('❌ Error al cargar el menú de administración:', err)
    });
  }

  /**
   * Validación de roles adaptada a tu lógica de 'canSee'
   */
  hasRole(allowedRoles?: string[]): boolean {
    if (!allowedRoles || allowedRoles.length === 0) return true;
    
    // Obtenemos los roles del usuario (ajusta según tu AuthService)
    const userRoles = this.currentUser()?.roles || []; 
    return allowedRoles.some(role => userRoles.includes(role));
  }

  /**
   * Lógica para el estado activo de submenús
   */
  isChildActive(item: MenuItem): boolean {
    if (!item.items) return false;
    return item.items.some(sub => sub.route && this.router.url.includes(sub.route));
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/']),
      error: () => this.router.navigate(['/login'])
    });
  }
}