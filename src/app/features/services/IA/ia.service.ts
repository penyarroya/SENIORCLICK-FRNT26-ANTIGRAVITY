// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root',
// })
// export class IAService {
  
// }


// src/app/services/ia/ia.service.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface IAResponse {
  success: boolean;
  response: string;
  provider: string;
  model: string;
}

@Injectable({
  providedIn: 'root'
})
export class IAService {
  private readonly baseUrl = environment.apiGateway;
  private readonly aiEndpoint = environment.aiEndpoint;  // ← Usar la variable del environment
  
  // URL completa: http://localhost:8222/api/v1/ai
  private readonly AI_BASE_URL = `${this.baseUrl}${this.aiEndpoint}`;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient
  ) {}

  /**
   * Obtiene respuesta automática de la IA
   */
  async getAutoResponse(question: string, context: string): Promise<string> {
    if (!isPlatformBrowser(this.platformId)) {
      return 'Servicio no disponible en SSR';
    }

    try {
      const token = this.getAuthToken();
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      
      const body = { question, context };
      
      const response = await lastValueFrom(
        this.http.post<IAResponse>(`${this.AI_BASE_URL}/generate`, body, { headers })
      );
      
      return response.success ? response.response : 'No se pudo generar respuesta';
    } catch (error) {
      console.error('Error llamando a IA:', error);
      return 'Lo siento, el servicio de IA no está disponible en este momento.';
    }
  }

  /**
   * Verifica si la IA está disponible
   */
  async isAIAvailable(): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    try {
      const token = this.getAuthToken();
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      
      const response = await lastValueFrom(
        this.http.get<any>(`${this.AI_BASE_URL}/health`, { headers })
      );
      
      return response.available === true;
    } catch {
      return false;
    }
  }

  /**
   * Obtiene sugerencia de IA para un comentario específico
   */
  async getSuggestionForComment(commentId: number): Promise<string> {
    if (!isPlatformBrowser(this.platformId)) {
      return 'Servicio no disponible en SSR';
    }

    try {
      const token = this.getAuthToken();
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      
      const response = await lastValueFrom(
        this.http.get<any>(`${this.AI_BASE_URL}/comment/${commentId}/suggestion`, { headers })
      );
      
      return response.suggestion || 'No se pudo generar sugerencia';
    } catch (error) {
      console.error('Error obteniendo sugerencia:', error);
      return 'No se pudo obtener sugerencia de IA';
    }
  }

  /**
   * Valida si una pregunta es relevante al contexto
   */
  async validateQuestionRelevance(question: string, context: string): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return true;
    }

    try {
      const token = this.getAuthToken();
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      
      const body = { question, context };
      
      const response = await lastValueFrom(
        this.http.post<any>(`${this.AI_BASE_URL}/validate`, body, { headers })
      );
      
      return response.relevant === true;
    } catch {
      return true;
    }
  }

  /**
   * Sugiere temas relacionados
   */
  async suggestRelatedTopics(question: string, context: string): Promise<string[]> {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }

    try {
      const token = this.getAuthToken();
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      
      const body = { question, context };
      
      const response = await lastValueFrom(
        this.http.post<any>(`${this.AI_BASE_URL}/suggest`, body, { headers })
      );
      
      return response.suggestions || [];
    } catch {
      return [];
    }
  }

  private getAuthToken(): string {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('accessToken') || 
             localStorage.getItem('token') || 
             '';
    }
    return '';
  }
}