import { Component, signal, inject, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MaterialModules } from '../../../../shared/materials/material.collection';

export interface HelpFaq {
  title: string;
  content: string;
}

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [CommonModule, RouterLink, ...MaterialModules],
  templateUrl: './help.component.html',
  styleUrl: './help.component.scss',
})
export class HelpComponent implements OnInit {
  private http = inject(HttpClient);
  
  // Usamos un Signal para almacenar las preguntas frecuentes
  faqs = signal<HelpFaq[]>([]);
  
  readonly step = signal(0);

  ngOnInit() {
    // Cargamos los datos desde el fichero JSON externo en la carpeta public/data
    this.http.get<HelpFaq[]>('/data/help-faq.json').subscribe({
      next: (data) => this.faqs.set(data),
      error: (err) => console.error('Error cargando las FAQs', err)
    });
  }

  setStep(index: number) {
    this.step.set(index);
  }

  // Función para facilitar el contacto por email
  contactSupport() {
    window.location.href = 'mailto:soporte@seniorclick.com?subject=Ayuda SeniorClick';
  }
}