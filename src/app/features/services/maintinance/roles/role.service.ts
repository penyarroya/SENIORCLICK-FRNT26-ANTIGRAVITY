import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RoleDTO } from '../../../models/mantinace/roles/role.model';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private http = inject(HttpClient);

  /** * Construcción dinámica: http://localhost:8222/api/v1/roles 
   * apiGateway: 'http://localhost:8222/api'
   * roleEndpoint: '/v1/roles'
   */
  private readonly API_URL = `${environment.apiGateway}${environment.roleEndpoint}`;

  /**
   * Obtiene todos los roles registrados
   */
  findAll(): Observable<RoleDTO[]> {
    return this.http.get<RoleDTO[]>(this.API_URL);
  }

  /**
   * Crea un nuevo rol (Envía el nombre y el Set de permisos)
   */
  create(role: RoleDTO): Observable<RoleDTO> {
    return this.http.post<RoleDTO>(this.API_URL, role);
  }

  /**
   * Actualiza un rol existente por su ID
   */
  update(id: number, role: RoleDTO): Observable<RoleDTO> {
    return this.http.put<RoleDTO>(`${this.API_URL}/${id}`, role);
  }

  /**
   * Elimina un rol del sistema
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  /**
   * Métodos extra basados en tu controlador de Spring Boot
   */
  addPermissionToRole(roleId: number, permissionName: string): Observable<RoleDTO> {
    return this.http.post<RoleDTO>(`${this.API_URL}/${roleId}/permissions/${permissionName}`, {});
  }

  removePermissionFromRole(roleId: number, permissionName: string): Observable<RoleDTO> {
    return this.http.delete<RoleDTO>(`${this.API_URL}/${roleId}/permissions/${permissionName}`);
  }
}