// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root',
// })
// export class UserProfileService {
  
// }

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}${environment.profileEndpoint}`;

  findAll(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  findById(userId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${userId}`);
  }

  create(profile: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, profile);
  }

  update(userId: number, profile: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${userId}`, profile);
  }

  delete(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`);
  }

  updateAvatar(userId: number, avatarUrl: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${userId}/avatar`, null, {
      params: { avatarUrl }
    });
  }
}
