import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ResourceService {
//  
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}/v1/resources`;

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

  findByPageId(pageId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', 'order'); // Orden predeterminado por el campo 'order'
    return this.http.get<any>(`${this.apiUrl}/by-page/${pageId}`, { params });
  }

  search(filters: { title?: string, type?: string, pageId?: number }, page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    if (filters.title) params = params.set('title', filters.title);
    if (filters.type) params = params.set('type', filters.type);
    if (filters.pageId) params = params.set('pageId', filters.pageId.toString());
    
    return this.http.get<any>(`${this.apiUrl}/search`, { params });
  }

  save(resource: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, resource);
  }

  update(id: number, resource: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, resource);
  }

  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}