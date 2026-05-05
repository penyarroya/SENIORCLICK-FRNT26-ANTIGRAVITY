import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap, catchError, throwError, of } from 'rxjs';
import { environment } from '../../../../environments/environment'; 

import { LoginResponse } from '../models/LoginResponse';
import { LoginRequest } from '../models/LoginRequest';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
//  
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly AUTH_URL = `${environment.apiGateway}${environment.authEndpoint}`;
  private readonly USER_INFO_KEY = 'user_info';
  private readonly TAB_SESSION_KEY = 'app_session_active'; // Clave para detectar F5
    
  // 1. Inicializamos el Signal llamando a la función pura
  currentUser = signal<LoginResponse | null>(this.getInitialUser());

  private readonly httpOptions = { withCredentials: true };

  constructor() {
    // 2. Si el signal es null (porque es entrada nueva o expiró), limpiamos el storage físico
    if (isPlatformBrowser(this.platformId) && !this.currentUser()) {
      this.fullLocalLogout();
    }
  }

  /**
   * FUNCIÓN PURA: Solo lee y retorna datos.
   * Ahora incluye la validación de pestaña para forzar logout al cerrar navegador.
   */
  private getInitialUser(): LoginResponse | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    // --- LÓGICA DE PERSISTENCIA POR PESTAÑA ---
    const isTabActive = sessionStorage.getItem(this.TAB_SESSION_KEY);

    // Si no hay rastro en sessionStorage, es un inicio de cero (Cierre de navegador o nueva pestaña)
    if (!isTabActive) {
      // Marcamos que a partir de ahora esta pestaña está activa (para soportar F5)
      sessionStorage.setItem(this.TAB_SESSION_KEY, 'true');
      return null; // Retornamos null para que el constructor limpie el localStorage
    }
    // ------------------------------------------
    const savedUser = localStorage.getItem(this.USER_INFO_KEY);
    if (!savedUser) return null;

    try {
      const user: LoginResponse = JSON.parse(savedUser);
      
      // Mantenemos tu validación de expiración original con la limpieza de prefijos
      if (user.token && this.isTokenExpired(user.token)) {
        return null;
      }
      return user;
    } catch (e) {
      return null;
    }
  }

  /**
   * Extrae el ID numérico del usuario desde el signal currentUser.
   */
  getUserId(): number | null {
    const user = this.currentUser(); // Accedemos al valor del Signal
    return user ? user.id : null;    // Retorna el número o null si no hay sesión
  }

  /**
   * Extrae el nombre de usuario desde el signal.
   */
  getUserName(): string {
    const user = this.currentUser(); 
    return user ? user.username : 'Usuario';
  }

  /**
   * Obtiene el token JWT del usuario actual.
   */
  getToken(): string | null {
    const user = this.currentUser();
    return user?.token ?? null;
  }
 
  //
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.AUTH_URL}/login`, credentials, this.httpOptions)
      .pipe(
        tap((response) => {
          // Al loguear, nos aseguramos de que la marca de pestaña exista
          if (isPlatformBrowser(this.platformId)) {
            sessionStorage.setItem(this.TAB_SESSION_KEY, 'true');
          }
          this.updateLocalSession(response);
        }),
        catchError((error) => this.handleError(error))
      );
  }

  logout(): Observable<void> {
    const user = this.currentUser();
    const body = user?.refreshToken ? { refreshToken: user.refreshToken } : {};

    return this.http.post<void>(`${this.AUTH_URL}/logout`, body, this.httpOptions)
      .pipe(
        tap(() => this.fullLocalLogout()),
        catchError(() => {
          this.fullLocalLogout();
          return of(void 0);
        })
      );
  }

  checkSession(): Observable<LoginResponse | null> {
    return this.http.get<LoginResponse>(`${this.AUTH_URL}/user-info`, this.httpOptions)
      .pipe(
        tap(user => this.updateLocalSession(user)),
        catchError(() => {
          this.fullLocalLogout();
          return of(null);
        })
      );
  }

  private updateLocalSession(user: LoginResponse): void {
    this.currentUser.set(user);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.USER_INFO_KEY, JSON.stringify(user));
    }
  }

  /**
   * LOGOUT LOCAL SEGURO: Limpia el estado reactivo, el almacenamiento físico y la marca de sesión.
   */
  private fullLocalLogout(): void {
    if (this.currentUser) {
      this.currentUser.set(null);
    }
    
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.USER_INFO_KEY);
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user_data');
      
      // Limpiamos también la marca para que la próxima entrada sea tratada como "nueva"
      sessionStorage.removeItem(this.TAB_SESSION_KEY);
      
      console.log('🧹 Sesión local y marca de pestaña limpiadas.');
    }
  }
  
  public isTokenExpired(token: string): boolean {
    try {
      // Limpieza automática del prefijo si el token no viene puro
      let cleanToken = token;
      if (token.includes('eyJ')) {
        cleanToken = token.substring(token.indexOf('eyJ'));
      }

      const parts = cleanToken.split('.');
      if (parts.length !== 3) return true;

      const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(payloadBase64));
      return Math.floor(Date.now() / 1000) >= payload.exp;
    } catch {
      return true; 
    }
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ocurrió un error inesperado';
    if (error.error && typeof error.error === 'object' && error.error.message) {
      errorMessage = error.error.message;
    } else if (error.status === 409) {
      errorMessage = 'El correo electrónico o usuario ya existe.';
    } else if (error.status === 500) {
      errorMessage = 'Este registro ya existe en el sistema.';
    } else if (error.status === 503) {
      errorMessage = 'El servidor de autenticación no responde.';
    } else if (error.status === 401) {
      errorMessage = 'Usuario o contraseña incorrectos.';
    }
    return throwError(() => new Error(errorMessage));
  }

  register(userData: unknown): Observable<unknown> {
    return this.http.post(`${this.AUTH_URL}/register`, userData, this.httpOptions)
      .pipe(catchError((err) => this.handleError(err)));
  }

  verifyOtp(data: { email: string, code: string }): Observable<any> {
    return this.http.post(`${this.AUTH_URL}/verify`, data, this.httpOptions)
      .pipe(catchError((err) => this.handleError(err)));
  }

  verifyEmail(email: string, code: string): Observable<any> {
    return this.verifyOtp({ email, code });
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.AUTH_URL}/forgot-password`, { email }, this.httpOptions)
      .pipe(catchError((err) => this.handleError(err)));
  }

  resetPassword(data: { email: string; code: string; newPassword: string }): Observable<any> {
    return this.http.post(`${this.AUTH_URL}/reset-password`, data, this.httpOptions)
      .pipe(catchError((err) => this.handleError(err)));
  }
}