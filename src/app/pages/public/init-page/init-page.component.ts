import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, inject, signal, Signal, OnDestroy, ViewChildren, QueryList, OnInit, PLATFORM_ID, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu'; 
import { MatDividerModule } from '@angular/material/divider'; 
import { RouterOutlet, RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../../core/auth/services/auth.service';
import { MenuGroup } from '../../../features/models/menus/menuGroup.models';
import { MenuItem } from '../../../features/models/menus/menuItem.models';
import { InstitutionService } from '../../../features/services/maintinance/institutions/institution.service';
import { MenuService } from '../../../features/services/menus/menu.service';
import { ThemeService } from '../../../features/services/Themes/theme.service';

@Component({
  selector: 'app-init-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    MatDividerModule,
    RouterOutlet
],
  templateUrl: './init-page.component.html',
  styleUrl: './init-page.component.scss',
})
export class InitPageComponent implements OnInit, OnDestroy {
  //
  private readonly menuService = inject(MenuService);  
  private readonly institutionService = inject(InstitutionService);
  private readonly themeService = inject(ThemeService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChildren(MatMenuTrigger) menuTriggers!: QueryList<MatMenuTrigger>;

  private currentOpenTrigger: MatMenuTrigger | null = null;
  private hoverTimer?: any;
  private closeTimer?: any;

   // institucionActual = signal<string | null>('Universidad Nacional');
   institucionActual = signal<string | null>('Cargando...');
   isDark = computed(() => this.themeService.darkMode());
   currentUser = this.authService.currentUser;
  readonly currentYear = new Date().getFullYear();

  menuData = signal<MenuGroup[]>([]);
  
  // 👇 NUEVA SIGNAL PARA EL MODO GENÉRICO
  isGenericMode = signal<boolean>(false);
  
   // 👇 RUTAS QUE DEBEN USAR MODO PANTALLA COMPLETA (SIN HEADER/FOOTER)
   private fullScreenRoutes = ['/explorar', '/mis-inscripciones', '/mis-resources'];
   // 👇 RUTAS QUE DEBEN USAR MODO PANTALLA COMPLETA (ANTES: solo las 3)
   // private genericModeRoutes = ['explorar', 'mis-inscripciones', 'mis-resources', 'recursos', 'ver'];
   private genericModeRoutes = ['explorar', 'mis-inscripciones', 'mis-resources', 'recursos', 'ver'];

  ngOnInit(): void {
    // 1. Carga del Menú (Tu código existente)
    this.menuService.getMenuConfig().subscribe({
      next: (data) => this.menuData.set(data),
      error: (err) => console.error('❌ Error menú:', err)
    });

    // 2. Carga de la Institución desde el Microservicio
    this.institutionService.getAll().subscribe({
      next: (institutions) => {
        // Como el Backend ya filtra las "activas", 
        // simplemente tomamos la primera que llegue.
        if (institutions && institutions.length > 0) {
          this.institucionActual.set(institutions[0].name);
        } else {
          this.institucionActual.set('Sin Institución Activa');
        }
      },
      error: (err) => {
        console.error('Error en el microservicio core:', err);
        this.institucionActual.set('Error de Conexión');
      }
    });
    
    // 👇 3. NUEVO: DETECTAR RUTAS PARA MODO PANTALLA COMPLETA
    // Solo ejecutar en el cliente, no en SSR
    if (isPlatformBrowser(this.platformId)) {
      // Escuchar cambios de ruta
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe((event: NavigationEnd) => {
        const currentUrl = event.urlAfterRedirects;
        const shouldBeGeneric = this.genericModeRoutes.some(route => 
          currentUrl.includes(route)
        );
        console.log('🔍 URL actual:', currentUrl);
        console.log('🎯 Modo genérico activado:', shouldBeGeneric);
        console.log('📋 Rutas que activan:', this.genericModeRoutes);
        this.isGenericMode.set(shouldBeGeneric);
      });
      
      // Verificar la ruta inicial
      const initialUrl = this.router.url;
      const shouldBeGeneric = this.genericModeRoutes.some(route => 
        initialUrl.includes(route)
      );
      this.isGenericMode.set(shouldBeGeneric);
    }
  }

  // Mejora: Apertura forzada por Click (Accesibilidad)
  forceOpen(trigger: MatMenuTrigger, event: MouseEvent): void {
    event.stopPropagation(); // Evita conflictos con el backdrop
    this.clearTimers();
    
    if (this.currentOpenTrigger && this.currentOpenTrigger !== trigger) {
      this.currentOpenTrigger.closeMenu();
    }
    
    trigger.openMenu();
    this.currentOpenTrigger = trigger;
  }

  onMouseEnter(trigger: MatMenuTrigger): void {
    if (this.closeTimer) clearTimeout(this.closeTimer);

    if (this.currentOpenTrigger === trigger) return;

    if (this.hoverTimer) clearTimeout(this.hoverTimer);

    // Si ya hay un menú abierto, el cambio es casi instantáneo (50ms)
    const delay = this.currentOpenTrigger ? 50 : 150;

    this.hoverTimer = setTimeout(() => {
      if (this.currentOpenTrigger && this.currentOpenTrigger !== trigger) {
        this.currentOpenTrigger.closeMenu();
      }
      trigger.openMenu();
      this.currentOpenTrigger = trigger;
    }, delay);
  }

  onMouseLeave(trigger: MatMenuTrigger): void {
    if (this.hoverTimer) clearTimeout(this.hoverTimer);

    this.closeTimer = setTimeout(() => {
      if (this.currentOpenTrigger === trigger) {
        trigger.closeMenu();
        this.currentOpenTrigger = null;
      }
    }, 250); // Tiempo para mover el ratón al panel del menú
  }

  cancelClose(): void {
    if (this.closeTimer) clearTimeout(this.closeTimer);
  }

  private clearTimers(): void {
    if (this.hoverTimer) clearTimeout(this.hoverTimer);
    if (this.closeTimer) clearTimeout(this.closeTimer);
  }

  canSee(item: MenuItem | MenuGroup): boolean {
    if (!item.roles || item.roles.length === 0) return true;
    const userRoles = this.currentUser()?.roles || [];
    return item.roles.some((role: string) => userRoles.includes(role));
  }

  handleAction(action?: string): void {
    if (!action) return;
    if (action === 'logout') this.onLogout();
    if (action === 'toggleTheme') this.toggleTheme();
  }

  toggleTheme(): void { this.themeService.toggleTheme(); }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/']),
      error: () => this.router.navigate(['/login'])
    });
  }

  ngOnDestroy(): void { 
    this.clearTimers(); 
  }
}