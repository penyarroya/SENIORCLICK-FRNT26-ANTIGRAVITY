// import { HttpInterceptorFn } from '@angular/common/http';
// import { inject, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser } from '@angular/common';
// import { AuthService } from '../../auth/services/auth.service';

// export const authInterceptor: HttpInterceptorFn = (req, next) => {
//   // 1. Inyectamos utilidades necesarias
//   const platformId = inject(PLATFORM_ID);
//   const authService = inject(AuthService);

//   // 2. Verificamos si estamos en el Navegador
//   // El servidor (SSR) no tiene acceso al token del cliente, así que si estamos
//   // en el servidor, pasamos la petición sin modificar para evitar errores.
//   if (!isPlatformBrowser(platformId)) {
//     return next(req);
//   }

//   // 3. Lógica del lado del Cliente (Navegador)
//   const user = authService.currentUser();
//   let authReq = req;

//   if (user?.token) {
//     authReq = req.clone({
//       setHeaders: {
//         // Estándar Bearer Token
//         Authorization: `Bearer ${user.token}`
//       },
//       // withCredentials es vital si tu Backend usa cookies HttpOnly para sesiones
//       withCredentials: true 
//     });
//   }

//   return next(authReq);
// };

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../../auth/services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. SSR Check: Si es el servidor, enviamos la petición tal cual.
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  // 2. Lógica del Cliente: Inyectar el Token si existe
  const user = authService.currentUser();
  let authReq = req;

  if (user?.token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${user.token}`
      },
      withCredentials: true 
    });
  }

  // 3. Manejo de Respuesta y Errores de sesión
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si el backend devuelve 401, el token ya no es válido
      if (error.status === 401) {
        console.warn('⚠️ Sesión inválida o expirada. Cerrando sesión...');
        
        // Ejecutamos logout para limpiar Signal y LocalStorage
        authService.logout().subscribe({
          next: () => router.navigate(['/login']),
          error: () => router.navigate(['/login']) // Siempre redirigir aunque falle el borrado en servidor
        });
      }
      
      return throwError(() => error);
    })
  );
};