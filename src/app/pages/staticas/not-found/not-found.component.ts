import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule, Location } from '@angular/common';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss'
})
export class NotFoundComponent {
//
  // Inyectamos el servicio de Angular explícitamente
  private readonly location = inject(Location); 

  readonly currentYear = new Date().getFullYear();

  goBack(): void {
    // Ahora 'this.location' será del tipo de Angular y reconocerá 'back()'
    this.location.back();
  }  
}