import { Injectable, signal, WritableSignal, effect, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  // Inyectamos el ID de la plataforma para saber si estamos en el navegador o servidor
  private readonly platformId = inject(PLATFORM_ID);

  /**
   * ✅ Definimos el Signal con tipo explícito boolean.
   * Esto evita el error ts(2571) en los componentes.
   */
  readonly darkMode: WritableSignal<boolean> = signal<boolean>(this.getInitialTheme());

  constructor() {
    /**
     * El 'effect' se ejecuta automáticamente cada vez que el valor de darkMode cambia.
     * Es la forma más limpia de sincronizar el estado con el DOM y LocalStorage.
     */
    effect(() => {
      const isDark = this.darkMode();
      
      // Solo ejecutamos manipulación del DOM si estamos en el navegador
      if (isPlatformBrowser(this.platformId)) {
        this.updateRenderedTheme(isDark);
      }
    });
  }

  /**
   * Alterna el estado del tema
   */
  toggleTheme(): void {
    this.darkMode.update((active) => !active);
  }

  /**
   * Aplica los cambios al atributo data-theme del HTML y guarda en LocalStorage
   */
  private updateRenderedTheme(isDark: boolean): void {
    const mode = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('darkMode', JSON.stringify(isDark));
  }

  /**
   * Determina el tema inicial basándose en LocalStorage o preferencia del sistema
   */
  private getInitialTheme(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem('darkMode');
      
      if (savedTheme !== null) {
        return JSON.parse(savedTheme);
      }

      // Si no hay nada guardado, usamos la preferencia del sistema operativo
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    
    // Por defecto en servidor (SSR) devolvemos falso para evitar parpadeos
    return false;
  }
}