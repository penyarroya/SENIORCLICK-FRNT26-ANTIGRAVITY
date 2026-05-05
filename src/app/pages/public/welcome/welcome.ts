import { Component, OnInit, signal, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http'; 
import { ThemeService } from '../../../shared/services/theme.service';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss'
})
export class WelcomePage implements OnInit {
  protected themeService = inject(ThemeService);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  
  slides = signal<string[]>([]);
  totalDuration = signal<number>(0);

  ngOnInit() {
    this.loadImages();
  }

  private loadImages() {
    // Intentamos cargar las imágenes desde el JSON
    this.http.get<string[]>('img/images.json').subscribe({
      next: (data) => {
        const images = data && data.length > 0 ? data : this.getFallbackImages();
        this.slides.set(images);
        this.totalDuration.set(images.length * 5);
      },
      error: (err) => {
        console.warn('⚠️ Usando imágenes de respaldo (img/images.json no encontrado)');
        const fallback = this.getFallbackImages();
        this.slides.set(fallback);
        this.totalDuration.set(fallback.length * 5);
      }
    });
  }

  private getFallbackImages(): string[] {
    return [
      'https://images.unsplash.com/photo-1516307361474-320674944405?q=80&w=1920',
      'https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=1920',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1920'
    ];
  }
}
