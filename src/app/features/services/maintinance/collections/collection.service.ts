import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CollectionService {
  private readonly http = inject(HttpClient);
  // Usamos apiGateway como tienes en tu configuración
  private readonly apiUrl = `${environment.apiGateway}/v1/collections`;

  /**
   * 1. OPERACIONES CRUD ESTÁNDAR
   */

  // Obtener todas con paginación (Para la tabla principal)
  findAll(page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(this.apiUrl, { params });
  }

  // Obtener una por ID
  findById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Crear nueva colección
  save(collection: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, collection);
  }

  // Actualizar colección existente
  update(id: number, collection: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, collection);
  }

  // Eliminar (Borrado lógico según tu @SQLDelete en Java)
  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * 2. OPERACIONES ESPECÍFICAS (Basadas en tus controladores)
   */

  // Buscar colecciones por Proyecto (Filtro jerárquico)
  findByProjectId(projectId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/by-project/${projectId}`, { params });
  }

  // Verificar si existe (Endpoint rápido)
  existsById(id: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/${id}/exists`);
  }
}