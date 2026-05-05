import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
// Importamos el environment (asegúrate de que la ruta relativa sea correcta)
import { PageResponse, UserDTO } from '../../../models/mantinace/users/user.model';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class UserService {
//  
  private http = inject(HttpClient);

  /** * Construcción dinámica: http://localhost:8222/api/users 
   * apiGateway ya trae el '/api' y userEndpoint trae el '/users'
   */
  private readonly API_URL = `${environment.apiGateway}${environment.userEndpoint}`;

  /**
   * Obtiene todos los usuarios paginados
   * Endpoint final: http://localhost:8222/api/users/all
   */
  findAll(page: number = 0, size: number = 10): Observable<PageResponse<UserDTO>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
      
    return this.http.get<PageResponse<UserDTO>>(`${this.API_URL}/all`, { params });
  }

  /**
   * Crea un usuario manualmente
   * Endpoint final: http://localhost:8222/api/users/create-manual
   */
  create(user: any): Observable<UserDTO> {
    return this.http.post<UserDTO>(`${this.API_URL}/create-manual`, user);
  }

  /**
   * Actualiza un usuario
   * Endpoint final: http://localhost:8222/api/users/{id}
   */
  update(id: number, user: any): Observable<UserDTO> {
    return this.http.put<UserDTO>(`${this.API_URL}/${id}`, user);
  }

  /**
   * Elimina un usuario
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  /**
   * Alterna el estado activo/inactivo
   */
  toggleStatus(id: number): Observable<UserDTO> {
    return this.http.patch<UserDTO>(`${this.API_URL}/${id}/toggle-status`, {});
  }

  /**
   * Busca usuarios por término
   */
  search(term: string, page: number = 0, size: number = 10): Observable<PageResponse<UserDTO>> {
    const params = new HttpParams()
      .set('term', term)
      .set('page', page.toString())
      .set('size', size.toString());
      
    return this.http.get<PageResponse<UserDTO>>(`${this.API_URL}/search`, { params });
  }
}