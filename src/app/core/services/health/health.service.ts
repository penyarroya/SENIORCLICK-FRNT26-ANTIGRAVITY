// import { Injectable, inject, PLATFORM_ID } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Router } from '@angular/router';
// import { isPlatformBrowser } from '@angular/common';
// import { interval, Subscription, switchMap, catchError, of, filter } from 'rxjs';
// import { environment } from '../../../../environments/environment.development';

// @Injectable({
//   providedIn: 'root'
// })
// export class HealthService {
//   private http = inject(HttpClient);
//   private router = inject(Router);
//   private platformId = inject(PLATFORM_ID);
//   private healthSub?: Subscription;

//   constructor() {
//     if (isPlatformBrowser(this.platformId)) {
//       this.startMonitoring();
//     }
//   }
 
//   // health.service.ts
//   startMonitoring() {
//       const rootGateway = environment.apiGateway.replace(/\/api$/, '');
//       const healthUrl = `${rootGateway}/actuator/health`;

//       this.healthSub = interval(20000)
//           .pipe(
//               filter(() => !this.router.url.includes('/server-down')), // 👈 Cambiado
//               switchMap(() => {
//                   console.log('🔍 Monitoreando salud en:', healthUrl);
//                   return this.http.get(healthUrl).pipe(
//                       catchError((error) => {
//                           if (error.status === 0) {
//                               console.error('🚨 Servidor offline (Status 0). Redirigiendo...');
//                               this.router.navigate(['/server-down']); // 👈 Nueva ruta
//                           } else {
//                               console.warn(`⚠️ El servidor respondió con ${error.status}, pero sigue online.`);
//                           }
//                           return of(null);
//                       })
//                   );
//               })
//           )
//           .subscribe();
//   }

//   stopMonitoring() {
//     this.healthSub?.unsubscribe();
//   }
// }


import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { interval, Subscription, switchMap, catchError, of, filter } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class HealthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private healthSub?: Subscription;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.startMonitoring();
    }
  }

  startMonitoring() {
    const rootGateway = environment.apiGateway.replace(/\/api$/, '');
    const healthUrl = `${rootGateway}/actuator/health`;

    this.healthSub = interval(20000)
      .pipe(
        // 🔥 No redirigir si ya estamos en server-down (evita bucles)
        filter(() => {
          const isInServerDown = this.router.url.includes('/server-down');
          if (isInServerDown) {
            // Opcional: log silencioso para saber que está pausado
            // console.log('🔇 HealthService pausado - En pantalla de error');
          }
          return !isInServerDown;
        }),
        switchMap(() => {
          console.log('🔍 Monitoreando salud en:', healthUrl);
          return this.http.get(healthUrl).pipe(
            catchError((error) => {
              if (error.status === 0) {
                console.error('🚨 Servidor offline. Redirigiendo a /server-down');
                // Verificar nuevamente por si acaso cambió la URL
                if (!this.router.url.includes('/server-down')) {
                  this.router.navigate(['/server-down']);
                }
              } else {
                console.warn(`⚠️ El servidor respondió con ${error.status}, pero sigue online.`);
              }
              return of(null);
            })
          );
        })
      )
      .subscribe();
  }

  stopMonitoring() {
    this.healthSub?.unsubscribe();
  }
}