import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { Header } from './shared/components/header/header';
import { ThemeService } from './shared/services/theme.service';
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected themeService = inject(ThemeService);
  private router = inject(Router);
  
  showHeader = signal(false); 
  showFooter = signal(true);
  currentYear = new Date().getFullYear();

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects;
      // Ocultamos el header global y el footer en la bienvenida y auth
      const isCleanPage = url === '/welcome' || url === '/' || url === '' || 
                          url === '/login' || url === '/register' || url === '/forgot-password' ||
                          url === '/help' || url === '/privacy' || url === '/terms' || url === '/about' ||
                          url === '/init-page' || url === '/404' ||
                          url === '/explorar' || url === '/mis-inscripciones' || url === '/mis-resources';
      
      this.showHeader.set(!isCleanPage);
      this.showFooter.set(!isCleanPage);
    });
  }
}
