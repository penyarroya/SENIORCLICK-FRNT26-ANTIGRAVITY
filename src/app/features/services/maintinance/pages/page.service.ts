import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PageService {
//  
  private readonly http = inject(HttpClient);
  // ⚠️ Asegúrate de que en tu environment el apiGateway apunte al micro de contenido
  // o que la ruta /v1/pages esté correctamente configurada en el Gateway.
  private readonly apiUrl = `${environment.apiGateway}/v1/pages`;

  /**
   * 1. CRUD Y BÚSQUEDAS (PageController)
   */

  findAll(page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(this.apiUrl, { params });
  }

  findById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  existsById(id: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/${id}/exists`);
  }

  findBySubtopicId(subtopicId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/by-subtopic/${subtopicId}`, { params });
  }

  findByAuthorId(authorId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/by-author/${authorId}`, { params });
  }

  // Búsqueda con filtros (Search)
  search(filters: { title?: string, format?: string, authorId?: number }, page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    if (filters.title) params = params.set('title', filters.title);
    if (filters.format) params = params.set('format', filters.format);
    if (filters.authorId) params = params.set('authorId', filters.authorId.toString());
    
    return this.http.get<any>(`${this.apiUrl}/search`, { params });
  }

  save(pageData: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, pageData);
  }

  update(id: number, pageData: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, pageData);
  }

  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * 2. CONTRIBUCIONES (PageContributionController)
   */

  getContributionsByPage(pageId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/${pageId}/contributions`, { params });
  }

  createContribution(pageId: number, contribution: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${pageId}/contributions`, contribution);
  }

  countContributions(pageId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/${pageId}/contributions/count`);
  }

  /**
   * 3. COMENTARIOS (PageCommentController)
   */

  getCommentsByPage(pageId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/${pageId}/comments`, { params });
  }

  createComment(pageId: number, comment: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${pageId}/comments`, comment);
  }
}