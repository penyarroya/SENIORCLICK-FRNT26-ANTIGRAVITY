import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { PageContent } from '../../../models/mantinace/pages/page.models';
import { SpringPageResponse } from '../../../models/mantinace/pages/pageComponente.models';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
//  
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiGateway}/v1/projects`;

  /**
   * Obtiene una lista paginada de proyectos/contenidos.
   * @param page Número de página (empezando en 0)
   * @param size Cantidad de elementos por página
   */
  //
  findAll(page: number, size: number, activo: boolean = true): Observable<SpringPageResponse<PageContent>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('active', activo.toString()); // <-- Esto activa el ProjectSpecifications.isActive(active)

    // Cambiamos la ruta a /search para que tome los filtros
    return this.http.get<SpringPageResponse<PageContent>>(`${this.apiUrl}/search`, { params });
  }

  /**
   * Obtiene un proyecto específico por su ID.
   */
  findById(id: number): Observable<PageContent> {
    return this.http.get<PageContent>(`${this.apiUrl}/${id}`);
  }

  //
  findByCriteria(termino: string, page: number, size: number): Observable<SpringPageResponse<PageContent>> {
    const params = new HttpParams()
      .set('title', termino)
      .set('active', 'true') // Filtro de activos para el backend
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', 'title')
      .set('sortDirection', 'asc');

    return this.http.get<SpringPageResponse<PageContent>>(`${this.apiUrl}/search`, { params });
  }

  /**
   * Crea un nuevo proyecto.
   * @param project Objeto con los datos de PageContent
   */
  create(project: PageContent): Observable<PageContent> {
    return this.http.post<PageContent>(this.apiUrl, project);
  }

  /**
   * Actualiza un proyecto existente.
   * @param id ID del proyecto a editar
   * @param project Objeto con los datos actualizados
   */
  update(id: number, project: PageContent): Observable<PageContent> {
    return this.http.put<PageContent>(`${this.apiUrl}/${id}`, project);
  }

  /**
   * Elimina (o desactiva) un proyecto por ID.
   * Dependiendo de tu backend, esto disparará el @SQLDelete (Soft Delete).
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * NUEVO: Búsqueda filtrada (Opcional, si tu backend tiene el endpoint)
   * Útil para el buscador del componente "Explorar Proyectos".
   */
  findByTitle(title: string, page: number, size: number): Observable<SpringPageResponse<PageContent>> {
    const params = new HttpParams()
      .set('title', title)
      .set('page', page.toString())
      .set('size', size.toString());
    
    return this.http.get<SpringPageResponse<PageContent>>(`${this.apiUrl}/search`, { params });
  }
}
