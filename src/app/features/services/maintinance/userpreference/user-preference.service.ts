import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class UserPreferenceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}${environment.preferenceEndpoint}`;

  // 🚀 AÑADE ESTO:
  findAll(): Observable<any[]> {
    // Asumiendo que el backend implementará un GET en la ruta base o /all
    return this.http.get<any[]>(`${this.apiUrl}/all`); 
  }

  // El controlador no tiene un "findAll", pero si lo necesitas para el admin
  // deberías implementarlo en el Java. Aquí usamos el GET por ID.
  getById(userId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${userId}`);
  }

  save(preferences: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, preferences);
  }

  reset(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`);
  }
}