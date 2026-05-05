import { Component, signal, inject, OnInit } from '@angular/core';
import { MaterialModules } from '../../../../shared/materials/material.collection';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

export interface PrivacySection {
  icon: string;
  title: string;
  content: string;
}

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [RouterLink, CommonModule, ...MaterialModules],
  templateUrl: './privacy.component.html',
  styleUrl: './privacy.component.scss',
})
export class PrivacyComponent implements OnInit {
  private http = inject(HttpClient);
  
  // Usamos un Signal para almacenar las secciones de privacidad
  privacySections = signal<PrivacySection[]>([]);
  
  ngOnInit() {
    // Cargamos los datos desde el fichero JSON externo en la carpeta public/data
    this.http.get<PrivacySection[]>('/data/privacy.json').subscribe({
      next: (data) => this.privacySections.set(data),
      error: (err) => console.error('Error cargando la política de privacidad', err)
    });
  }
}
