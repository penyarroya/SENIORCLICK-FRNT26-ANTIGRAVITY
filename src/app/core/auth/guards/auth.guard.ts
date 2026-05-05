import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // 1. 💡 REGLA DE ORO PARA SSR:
  // Si estamos en el servidor, permitimos pasar (return true).
  // La protección real ocurrirá un milisegundo después en el navegador,
  // donde el AuthService ya habrá recuperado al usuario del localStorage.
  if (!isPlatformBrowser(platformId)) {
    return true; 
  }

  // 2. Lógica en el Navegador:
  // El Signal ya está hidratado síncronamente gracias a tu nueva versión del AuthService.
  if (authService.currentUser()) {
    return true; 
  }

  // 3. Si llegamos aquí en el navegador y no hay usuario, bloqueamos.
  console.warn('Acceso denegado: Redirigiendo al login...');
  return router.parseUrl('/login');
};