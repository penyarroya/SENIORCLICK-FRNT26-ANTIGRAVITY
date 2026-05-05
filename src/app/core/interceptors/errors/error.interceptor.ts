import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // 💡 1. SILENCIADOR DE HEALTH CHECK:
      if (req.url.includes('actuator/health')) {
        return throwError(() => error);
      }

      const isBrowser = isPlatformBrowser(platformId);
      const location = isBrowser ? 'Navegador' : 'Servidor (SSR)';
      
      // Extraer el mensaje de error del backend
      let errorMessage = 'Ha ocurrido un error inesperado';
      
      if (error.error) {
        // Si el backend devuelve un string
        if (typeof error.error === 'string') {
          errorMessage = error.error;
        }
        // Si devuelve un objeto con 'message'
        else if (error.error.message) {
          errorMessage = error.error.message;
        }
        // Si devuelve un objeto con 'msg'
        else if (error.error.msg) {
          errorMessage = error.error.msg;
        }
        // Si devuelve un objeto con 'error'
        else if (error.error.error) {
          errorMessage = error.error.error;
        }
        // Si es un ValidationErrorDTO de Spring Boot
        else if (error.error.errors && Array.isArray(error.error.errors)) {
          errorMessage = error.error.errors[0].defaultMessage || errorMessage;
        }
      }
      
      // 2. Log detallado para errores de negocio
      console.error(`🚨 [Error en ${location}]:`, {
        url: req.url,
        status: error.status,
        message: errorMessage,
        originalError: error.error,
        timestamp: new Date().toISOString()
      });

      // 3. Feedback en consola según el tipo de error
      if (isBrowser) {
        switch (error.status) {
          case 403:
            console.error('🚫 No tienes permisos para esta acción.');
            break;
          case 404:
            console.warn('🔍 El recurso solicitado no existe (404).');
            break;
          case 409:
            console.warn('⚠️ Conflicto: El recurso ya existe (409).');
            break;
          case 0:
            console.error('🌐 Error de conexión. El servidor no responde.');
            break;
          default:
            if (error.status >= 500) {
              console.error('🔥 Error crítico en el servidor (5xx).');
            }
        }
      }

      // 🎯 IMPORTANTE: Devolver un error enriquecido con status y message
      const enrichedError = {
        status: error.status,
        message: errorMessage,
        originalError: error,
        timestamp: new Date().toISOString()
      };
      
      return throwError(() => enrichedError);
    })
  );
};