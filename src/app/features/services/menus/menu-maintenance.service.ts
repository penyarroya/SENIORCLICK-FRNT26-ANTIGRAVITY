import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MenuGroup } from '../../models/menus/menuGroup.models';

@Injectable({
  providedIn: 'root',
})
export class MenuMaintenanceService {
//
  //
  // En Angular 20 preferimos 'inject' sobre el constructor
  private readonly http = inject(HttpClient);
  
  // Ruta al archivo que debes crear en src/assets/data/
  private readonly JSON_URL = '/menus/menuManten.json';

  getMenuConfig(): Observable<MenuGroup[]> {
    return this.http.get<MenuGroup[]>(this.JSON_URL);
  }    
}
