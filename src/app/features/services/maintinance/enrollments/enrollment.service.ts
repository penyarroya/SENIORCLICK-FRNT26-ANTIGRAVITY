import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { Enrollment } from '../../../models/mantinace/enrollments/enrollment.model';
// Importa tu interfaz aquí

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {
//  
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}/v1/enrollments`;

  // 1. En findAll, el contenido del Page será de tipo Enrollment
  findAll(page: number = 0, size: number = 10, sortBy: string = 'id', sortDirection: string = 'asc'): Observable<any> {
    const params = this.createPaginationParams(page, size, sortBy, sortDirection);
    return this.http.get<any>(this.apiUrl, { params });
  }

  // 2. Aquí devuelves un objeto Enrollment exacto
  findById(id: number): Observable<Enrollment> {
    return this.http.get<Enrollment>(`${this.apiUrl}/${id}`);
  }

  // 3. En el guardado, el parámetro DEBE ser tipo Enrollment
  save(enrollment: Enrollment): Observable<Enrollment> {
    return this.http.post<Enrollment>(this.apiUrl, enrollment);
  }

  // 4. En el update, aseguras que los datos editados sigan la interfaz
  update(id: number, enrollment: Partial<Enrollment>): Observable<Enrollment> {
    return this.http.put<Enrollment>(`${this.apiUrl}/${id}`, enrollment);
  }

  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // 5. El resultado de la búsqueda también contendrá Enrollments
  search(filters: any, page: number = 0, size: number = 10, sortBy: string = 'id', sortDirection: string = 'asc'): Observable<any> {
    let params = this.createPaginationParams(page, size, sortBy, sortDirection);
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params = params.set(key, filters[key].toString());
      }
    });
    return this.http.get<any>(`${this.apiUrl}/search`, { params });
  }

  // --- HELPER ---
  private createPaginationParams(page: number, size: number, sortBy: string, sortDirection: string): HttpParams {
    return new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);
  }
}
