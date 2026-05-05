import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PermissionDTO } from '../../../models/mantinace/permisions/permission.models';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private http = inject(HttpClient);
  
  // URL base apuntando a tu microservicio de Spring Boot
  // private readonly apiUrl = 'http://localhost:8080/api/v1/permissions'; 
  private readonly apiUrl = `${environment.apiGateway}${environment.permissionEndpoint || '/v1/permissions'}`;

  /**
   * Obtiene todos los permisos (GET /api/v1/permissions)
   */
  findAll(): Observable<PermissionDTO[]> {
    return this.http.get<PermissionDTO[]>(this.apiUrl);
  }

  /**
   * Obtiene un permiso por su ID (GET /api/v1/permissions/{id})
   */
  findById(id: number): Observable<PermissionDTO> {
    return this.http.get<PermissionDTO>(`${this.apiUrl}/${id}`);
  }

  /**
   * Busca por nombre (GET /api/v1/permissions/by-name?name=...)
   * Útil para validaciones en tiempo real
   */
  findByName(name: string): Observable<PermissionDTO> {
    const params = new HttpParams().set('name', name);
    return this.http.get<PermissionDTO>(`${this.apiUrl}/by-name`, { params });
  }

  /**
   * Crea un nuevo permiso (POST /api/v1/permissions)
   */
  create(permission: PermissionDTO): Observable<PermissionDTO> {
    return this.http.post<PermissionDTO>(this.apiUrl, permission);
  }

  /**
   * Actualiza un permiso completo (PUT /api/v1/permissions/{id})
   */
  update(id: number, permission: PermissionDTO): Observable<PermissionDTO> {
    return this.http.put<PermissionDTO>(`${this.apiUrl}/${id}`, permission);
  }

  /**
   * Actualización parcial (PATCH /api/v1/permissions/{id})
   * Lo incluimos porque tu controlador de Spring lo soporta
   */
  partialUpdate(id: number, permission: Partial<PermissionDTO>): Observable<PermissionDTO> {
    return this.http.patch<PermissionDTO>(`${this.apiUrl}/${id}`, permission);
  }

  /**
   * Elimina un permiso (DELETE /api/v1/permissions/{id})
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Verifica si existe (GET /api/v1/permissions/{id}/exists)
   */
  exists(id: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/${id}/exists`);
  }
}