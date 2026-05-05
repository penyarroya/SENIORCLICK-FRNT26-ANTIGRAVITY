import { Component, signal, inject, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MaterialModules } from '../../../../shared/materials/material.collection';

export interface TermsSection {
  icon: string;
  title: string;
  content: string;
}

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [CommonModule, RouterLink, ...MaterialModules],
  templateUrl: './terms.component.html',
  styleUrl: './terms.component.scss',
})
export class TermsComponent implements OnInit {
  private http = inject(HttpClient);
  
  // Signal para almacenar las secciones de términos
  termsSections = signal<TermsSection[]>([]);
  
  ngOnInit() {
    this.http.get<TermsSection[]>('/data/terms.json').subscribe({
      next: (data) => this.termsSections.set(data),
      error: (err) => console.error('Error cargando los términos', err)
    });
  }

  // Función para imprimir
  printPage() {
    window.print();
  }
}