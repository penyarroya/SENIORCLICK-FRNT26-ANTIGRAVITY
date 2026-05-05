import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { UserProgressDTO } from '../../../models/mantinace/userprogress/user-progress.model';

@Injectable({
  providedIn: 'root'
})
export class UserProgressService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}/v1/user-progress`;

  // Retorna un objeto Page de Spring que contiene una lista de DTOs
  findAll(page: number = 0, size: number = 10, sortBy: string = 'id', sortDirection: string = 'asc'): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);
    return this.http.get<any>(this.apiUrl, { params });
  }

  findById(id: number): Observable<UserProgressDTO> {
    return this.http.get<UserProgressDTO>(`${this.apiUrl}/${id}`);
  }

  findByEnrollmentId(enrollmentId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/by-enrollment/${enrollmentId}`, { params });
  }

  save(progress: UserProgressDTO): Observable<UserProgressDTO> {
    return this.http.post<UserProgressDTO>(this.apiUrl, progress);
  }

  update(id: number, progress: UserProgressDTO): Observable<UserProgressDTO> {
    return this.http.put<UserProgressDTO>(`${this.apiUrl}/${id}`, progress);
  }

  updateMotivation(id: number, motivationMessage: string): Observable<UserProgressDTO> {
    return this.http.patch<UserProgressDTO>(`${this.apiUrl}/${id}/motivation`, { motivationMessage });
  }

  updateStatus(id: number, status: string): Observable<UserProgressDTO> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<UserProgressDTO>(`${this.apiUrl}/${id}/status`, null, { params });
  }

  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}