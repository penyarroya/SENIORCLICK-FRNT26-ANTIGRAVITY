import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
//  
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}/v1/comments`;

  findAll(page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', 'createdAt')
      .set('sortDirection', 'desc');
    return this.http.get<any>(this.apiUrl, { params });
  }

  findById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  findByPageId(pageId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/by-page/${pageId}`, { params });
  }

  findReplies(commentId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${commentId}/replies`);
  }

  save(comment: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, comment);
  }

  update(id: number, comment: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, comment);
  }

  // Métodos Patch para estados rápidos
  resolve(id: number): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${id}/resolve`, {});
  }

  unresolve(id: number): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${id}/unresolve`, {});
  }

  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  search(filters: any, page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined) {
        params = params.set(key, filters[key].toString());
      }
    });
    return this.http.get<any>(`${this.apiUrl}/search`, { params });
  }

  // ✅ NUEVO: Soft delete (marcar como inactivo)
  softDelete(id: number, reason?: string): Observable<any> {
    const data = {
      active: false,
      deletedAt: new Date().toISOString(),
      deletionReason: reason || 'user_request'
    };
    return this.http.patch(`${this.apiUrl}/${id}`, data);
  }
  
  // ✅ NUEVO: Restaurar pregunta eliminada
  restore(id: number): Observable<any> {
    const data = {
      active: true,
      deletedAt: null,
      deletionReason: null
    };
    return this.http.patch(`${this.apiUrl}/${id}`, data);
  }
  
  // ✅ NUEVO: Obtener solo preguntas activas
  findActiveByPageId(pageId: number, page: number, size: number): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('active', 'true');
    return this.http.get(`${this.apiUrl}/page/${pageId}`, { params });
  }
}