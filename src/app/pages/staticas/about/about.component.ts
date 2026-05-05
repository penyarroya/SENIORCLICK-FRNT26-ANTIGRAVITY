import { CommonModule, Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MaterialModules } from '../../../shared/materials/material.collection';

export interface AboutFeature {
  icon: string;
  text: string;
}

export interface AboutContact {
  location: string;
  email: string;
}

export interface AboutData {
  title: string;
  tagline: string;
  intro: string;
  features: AboutFeature[];
  contact: AboutContact;
}

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule, ...MaterialModules],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class AboutComponent implements OnInit {
  private readonly location = inject(Location);
  private readonly http = inject(HttpClient);

  // Signal para almacenar los datos del about
  aboutData = signal<AboutData | null>(null);

  ngOnInit(): void {
    this.http.get<AboutData>('/data/about.json').subscribe({
      next: (data) => this.aboutData.set(data),
      error: (err) => console.error('Error cargando about.json', err)
    });
  }

  goBack(): void {
    this.location.back();
  }
}
