import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/services/auth.service';

export const publicGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Si el usuario ya está autenticado (Signal con datos)
  if (authService.currentUser()) {
    // Lo mandamos al dashboard o home
    return router.parseUrl('/init-page'); 
  }

  // Si NO está autenticado, le permitimos ver el Login
  return true;
};