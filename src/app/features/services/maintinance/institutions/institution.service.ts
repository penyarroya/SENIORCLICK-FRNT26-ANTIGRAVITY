import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { InstitutionDTO } from '../../../models/mantinace/institunions/institution.models';
// Asegúrate de que la ruta al environment sea la correcta según tu estructura

@Injectable({
  providedIn: 'root'
})
export class InstitutionService {
//  
  private readonly http = inject(HttpClient);

  /**
   * Construye la URL base: http://localhost:8222/api/v1/institutions
   * Pasa a través del API Gateway (8222)
   */
  private readonly apiUrl = `${environment.apiGateway}${environment.institutionEndpoint}`;

  // --- MÉTODOS DE LECTURA (GET) ---

  /** Obtiene todas las instituciones */
  getAll(): Observable<InstitutionDTO[]> {
    return this.http.get<InstitutionDTO[]>(this.apiUrl);
  }

  /** Obtiene una institución específica por ID */
  getById(id: number): Observable<InstitutionDTO> {
    return this.http.get<InstitutionDTO>(`${this.apiUrl}/${id}`);
  }

  /** Busca por nombre: .../search/name?name=Universidad */
  getByName(name: string): Observable<InstitutionDTO> {
    const params = new HttpParams().set('name', name);
    return this.http.get<InstitutionDTO>(`${this.apiUrl}/search/name`, { params });
  }

  /** Busca por email: .../search/email?email=test@test.com */
  getByEmail(email: string): Observable<InstitutionDTO> {
    const params = new HttpParams().set('email', email);
    return this.http.get<InstitutionDTO>(`${this.apiUrl}/search/email`, { params });
  }

  /** Verifica existencia (Devuelve boolean) */
  exists(id: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/${id}/exists`);
  }

  // --- MÉTODOS DE ESCRITURA (POST, PUT, DELETE, PATCH) ---

  /** Crea una nueva institución */
  create(institution: InstitutionDTO): Observable<InstitutionDTO> {
    return this.http.post<InstitutionDTO>(this.apiUrl, institution);
  }

  /** Actualiza una institución existente */
  update(id: number, institution: InstitutionDTO): Observable<InstitutionDTO> {
    return this.http.put<InstitutionDTO>(`${this.apiUrl}/${id}`, institution);
  }

  /** Elimina una institución */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /** Restaura una institución (Soft delete recovery) */
  restore(id: number): Observable<InstitutionDTO> {
    return this.http.patch<InstitutionDTO>(`${this.apiUrl}/${id}/restore`, {});
  }
}