// import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
// import { inject, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser } from '@angular/common';
// import { MatSnackBar } from '@angular/material/snack-bar';
// import { Router } from '@angular/router'; 
// import { catchError, throwError, retry } from 'rxjs';

// export const healthInterceptor: HttpInterceptorFn = (req, next) => {
//   const platformId = inject(PLATFORM_ID);
//   const isBrowser = isPlatformBrowser(platformId);
//   const router = inject(Router);
//   const snackBar = isBrowser ? inject(MatSnackBar) : null;

//   return next(req).pipe(
//     // Intento rápido (solo si no es registro, para no re-enviar datos duplicados)
//     retry({
//       count: req.url.includes('/register') ? 0 : 1, 
//       delay: 500 
//     }), 

//     catchError((error: HttpErrorResponse) => {
//       if (!isBrowser) return throwError(() => error);

//       // EXCEPCIÓN CRÍTICA: Si es un error de registro, NO lo tratamos como falla de salud
//       // Dejamos que el errorInterceptor o el componente lo manejen.
//       if (req.url.includes('/register')) {
//         return throwError(() => error);
//       }

//       const isCriticalError = error.status === 0 || error.status >= 500;
//       const isHealthCheck = req.url.includes('/actuator/health');

//       // 1. Silencio total si ya estamos en mantenimiento
//       if (isHealthCheck && router.url.includes('/maintenance')) {
//         return throwError(() => error); 
//       }

//       // 2. Redirección a mantenimiento (Solo si NO es registro y es crítico)
//       if (isCriticalError) {
//         if (!router.url.includes('/maintenance')) {
//           router.navigate(['/maintenance']);
//           return throwError(() => error);
//         }
//       }

//       if (error.status === 401) return throwError(() => error);

//       // 3. Snackbar para errores menores
//       if (!isHealthCheck) {
//         let mensajeError = 'Ha ocurrido un error inesperado';
//         if (error.status === 403) mensajeError = 'No tienes permisos.';

//         snackBar?.open(mensajeError, 'Cerrar', {
//           duration: 4000,
//           panelClass: ['error-snackbar'],
//           horizontalPosition: 'right',
//           verticalPosition: 'top'
//         });
//       }

//       return throwError(() => error);
//     })
//   );
// };






// import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
// import { inject, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser } from '@angular/common';
// import { MatSnackBar } from '@angular/material/snack-bar';
// import { Router } from '@angular/router'; 
// import { catchError, throwError, retry } from 'rxjs';

// export const healthInterceptor: HttpInterceptorFn = (req, next) => {
//   const platformId = inject(PLATFORM_ID);
//   const isBrowser = isPlatformBrowser(platformId);
//   const router = inject(Router);
//   const snackBar = isBrowser ? inject(MatSnackBar) : null;
  
//   // 🔥 Detectar si es health check ANTES que cualquier otra cosa
//   const isHealthCheck = req.url.includes('/actuator/health');
  
//   // 🔥 SI es health check, dejarlo pasar SIEMPRE sin bloquear
//   if (isHealthCheck) {
//     console.log('🔍 [Interceptor] Health check permitido siempre');
//     return next(req).pipe(
//       catchError((error: HttpErrorResponse) => {
//         console.log('❌ [Interceptor] Health check falló:', error.status);
//         return throwError(() => error);
//       })
//     );
//   }
  
//   // 🔥 Obtener URL actual y verificar si estamos en modo mantenimiento
//   const currentUrl = router.url;
//   const isInMaintenanceMode = currentUrl.includes('/server-down') || currentUrl.includes('/maintenance');

//   // 🔥 Solo bloquear peticiones que NO son health check cuando estamos en mantenimiento
//   if (isInMaintenanceMode) {
//     console.warn(`🚫 [Interceptor] Modo mantenimiento activo - Bloqueando petición: ${req.url}`);
//     return throwError(() => new Error('Backend no disponible - Modo mantenimiento'));
//   }

//   return next(req).pipe(
//     // Intento rápido (solo si no es registro)
//     retry({
//       count: req.url.includes('/register') ? 0 : 1, 
//       delay: 500 
//     }), 

//     catchError((error: HttpErrorResponse) => {
//       if (!isBrowser) return throwError(() => error);

//       // EXCEPCIÓN CRÍTICA: Si es un error de registro, NO lo tratamos como falla de salud
//       if (req.url.includes('/register')) {
//         return throwError(() => error);
//       }

//       const isCriticalError = error.status === 0 || error.status >= 500;

//       // 🔥 Redirección a server-down SOLO si es error crítico Y NO estamos en modo mantenimiento
//       if (isCriticalError && !isInMaintenanceMode) {
//         console.error('🚨 [Interceptor] Error crítico detectado. Redirigiendo a server-down');
//         router.navigate(['/server-down']);
//         return throwError(() => error);
//       }

//       // Manejo de errores de autenticación
//       if (error.status === 401) {
//         if (!currentUrl.includes('/login') && !currentUrl.includes('/register')) {
//           // router.navigate(['/login']);
//         }
//         return throwError(() => error);
//       }

//       // Snackbar para errores no críticos
//       if (!isHealthCheck && !isInMaintenanceMode) {
//         let mensajeError = 'Ha ocurrido un error inesperado';
        
//         if (error.status === 403) {
//           mensajeError = 'No tienes permisos para realizar esta acción';
//         } else if (error.status === 404) {
//           mensajeError = 'Recurso no encontrado';
//         } else if (error.status === 409) {
//           mensajeError = 'Conflicto con el estado actual del servidor';
//         } else if (error.status === 400) {
//           mensajeError = 'Datos inválidos. Verifica la información';
//         }
        
//         snackBar?.open(mensajeError, 'Cerrar', {
//           duration: 4000,
//           panelClass: ['error-snackbar'],
//           horizontalPosition: 'right',
//           verticalPosition: 'top'
//         });
//       }

//       return throwError(() => error);
//     })
//   );
// };



//30/04/2026
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router'; 
import { catchError, throwError, retry } from 'rxjs';

export const healthInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const isBrowser = isPlatformBrowser(platformId);
  const router = inject(Router);
  const snackBar = isBrowser ? inject(MatSnackBar) : null;
  
  // 🔥 Detectar si es health check
  const isHealthCheck = req.url.includes('/actuator/health');
  
  // ✅ Detectar si es petición de menú (archivo .json)
  const isMenuRequest = req.url.includes('.json') || req.url.includes('/menus/');
  
  // ✅ NUEVO: Detectar cualquier llamada al backend (localhost:8222)
  const isBackendRequest = req.url.includes('localhost:8222') || req.url.includes('/api/');
  
  // 🔥 SI es health check, menú o backend, dejarlo pasar
  if (isHealthCheck || isMenuRequest || isBackendRequest) {
    if (isBackendRequest) {
      console.log('📡 [Interceptor] Backend request permitida:', req.url);
    } else if (isMenuRequest) {
      console.log('📋 [Interceptor] Petición de menú permitida:', req.url);
    } else {
      console.log('🔍 [Interceptor] Health check permitido siempre');
    }
    return next(req);
  }
  
  // 🔥 Obtener URL actual y verificar si estamos en modo mantenimiento
  const currentUrl = router.url;
  const isInMaintenanceMode = currentUrl.includes('/server-down') || currentUrl.includes('/maintenance');

  // 🔥 Solo bloquear peticiones que NO son health check, menú o backend
  if (isInMaintenanceMode) {
    console.warn(`🚫 [Interceptor] Modo mantenimiento activo - Bloqueando petición: ${req.url}`);
    return throwError(() => new Error('Backend no disponible - Modo mantenimiento'));
  }

  return next(req).pipe(
    retry({
      count: req.url.includes('/register') ? 0 : 1, 
      delay: 500 
    }), 

    catchError((error: HttpErrorResponse) => {
      if (!isBrowser) return throwError(() => error);

      if (req.url.includes('/register')) {
        return throwError(() => error);
      }

      const isCriticalError = error.status === 0 || error.status >= 500;

      if (isCriticalError && !isInMaintenanceMode) {
        console.error('🚨 [Interceptor] Error crítico detectado. Redirigiendo a server-down');
        router.navigate(['/server-down']);
        return throwError(() => error);
      }

      if (error.status === 401) {
        if (!currentUrl.includes('/login') && !currentUrl.includes('/register')) {
          // router.navigate(['/login']);
        }
        return throwError(() => error);
      }

      if (!isHealthCheck && !isInMaintenanceMode) {
        let mensajeError = 'Ha ocurrido un error inesperado';
        
        if (error.status === 403) {
          mensajeError = 'No tienes permisos para realizar esta acción';
        } else if (error.status === 404) {
          mensajeError = 'Recurso no encontrado';
        } else if (error.status === 409) {
          mensajeError = 'Conflicto con el estado actual del servidor';
        } else if (error.status === 400) {
          mensajeError = 'Datos inválidos. Verifica la información';
        }
        
        snackBar?.open(mensajeError, 'Cerrar', {
          duration: 4000,
          panelClass: ['error-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
      }

      return throwError(() => error);
    })
  );
};