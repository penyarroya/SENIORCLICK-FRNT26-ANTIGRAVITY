// import { inject, Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { environment } from '../../../../../environments/environment';

// @Injectable({
//   providedIn: 'root'
// })
// export class ContributionService {
// //  
//   private readonly http = inject(HttpClient);
//   private readonly apiUrl = `${environment.apiGateway}/v1/contributions`;

//   findAll(page: number = 0, size: number = 10, sortBy: string = 'createdAt', sortDirection: string = 'desc'): Observable<any> {
//     const params = new HttpParams()
//       .set('page', page.toString())
//       .set('size', size.toString())
//       .set('sortBy', sortBy)
//       .set('sortDirection', sortDirection);
//     return this.http.get<any>(this.apiUrl, { params });
//   }

//   findById(id: number): Observable<any> {
//     return this.http.get<any>(`${this.apiUrl}/${id}`);
//   }

//   findByPageId(pageId: number, page: number = 0, size: number = 10): Observable<any> {
//     const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
//     return this.http.get<any>(`${this.apiUrl}/by-page/${pageId}`, { params });
//   }

//   save(contribution: any): Observable<any> {
//     return this.http.post<any>(this.apiUrl, contribution);
//   }

//   update(id: number, contribution: any): Observable<any> {
//     return this.http.put<any>(`${this.apiUrl}/${id}`, contribution);
//   }

//   deleteById(id: number): Observable<void> {
//     return this.http.delete<void>(`${this.apiUrl}/${id}`);
//   }

//   search(filters: any, page: number = 0, size: number = 10): Observable<any> {
//     let params = new HttpParams().set('page', page.toString()).set('size', size.toString());
//     Object.keys(filters).forEach(key => {
//       if (filters[key] !== null && filters[key] !== undefined) {
//         params = params.set(key, filters[key].toString());
//       }
//     });
//     return this.http.get<any>(`${this.apiUrl}/search`, { params });
//   }
// }

import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ContributionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}/v1/contributions`;

  // Configuración común para Cookies HttpOnly
  private readonly httpOptions = { withCredentials: true };

  findAll(page: number = 0, size: number = 10, sortBy: string = 'createdAt', sortDirection: string = 'desc'): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);
    
    return this.http.get<any>(this.apiUrl, { params, ...this.httpOptions });
  }

  findById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, this.httpOptions);
  }

  findByPageId(pageId: number, page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/by-page/${pageId}`, { params, ...this.httpOptions });
  }

  save(contribution: any): Observable<any> {
    // IMPORTANTE: Aquí se envía el JSON con withCredentials
    return this.http.post<any>(this.apiUrl, contribution, this.httpOptions);
  }

  update(id: number, contribution: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, contribution, this.httpOptions);
  }

  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.httpOptions);
  }

  search(filters: any, page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined) {
        params = params.set(key, filters[key].toString());
      }
    });
    return this.http.get<any>(`${this.apiUrl}/search`, { params, ...this.httpOptions });
  }
}