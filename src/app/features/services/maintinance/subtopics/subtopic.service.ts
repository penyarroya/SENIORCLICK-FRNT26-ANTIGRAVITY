import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SubtopicService {
//  
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}/v1/subtopics`;

  findAll(page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(this.apiUrl, { params });
  }

  findById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  findByTopicId(topicId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/by-topic/${topicId}`, { params });
  }

  save(subtopic: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, subtopic);
  }

  update(id: number, subtopic: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, subtopic);
  }

  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  existsById(id: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/${id}/exists`);
  }

  // Obtener la página asociada a un subtema
  getPageBySubtema(subtemaId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${subtemaId}/page`);
  }
}