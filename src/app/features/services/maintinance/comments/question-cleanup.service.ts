// services/maintinance/questions/question-cleanup.service.ts
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CommentService } from './comment.service';

@Injectable({ providedIn: 'root' })
export class QuestionCleanupService {
  
  constructor(private commentService: CommentService) {}
  
  /**
   * Eliminar preguntas pendientes sin respuestas con más de X días
   */
  async cleanupOldPendingQuestions(dias: number = 30): Promise<void> {
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - dias);
    
    console.log(`🧹 Limpiando preguntas pendientes anteriores a ${fechaLimite.toISOString()}`);
    
    let eliminadas = 0;
    let pagina = 0;
    let continuar = true;
    
    while (continuar) {
      try {
        // Obtener todas las preguntas
        const response = await firstValueFrom(
          this.commentService.findAll(pagina, 100)
        );
        
        const preguntas = response.content || [];
        
        // Filtrar preguntas pendientes (sin respuestas) y antiguas
        const paraEliminar = preguntas.filter((q: any) => {
          const esPregunta = q.parentId === null || q.parentId === undefined;
          const esPendiente = !q.resolved;
          const sinRespuestas = (!q.repliesCount || q.repliesCount === 0);
          const esAntigua = new Date(q.createdAt) < fechaLimite;
          
          return esPregunta && esPendiente && sinRespuestas && esAntigua;
        });
        
        // Eliminar cada pregunta
        for (const pregunta of paraEliminar) {
          await firstValueFrom(this.commentService.deleteById(pregunta.id));
          eliminadas++;
          console.log(`🗑️ Pregunta ${pregunta.id} eliminada automáticamente por antigüedad`);
        }
        
        // Verificar si hay más páginas
        continuar = !response.last && pagina < 10;
        pagina++;
        
      } catch (error) {
        console.error('Error en limpieza automática:', error);
        continuar = false;
      }
    }
    
    console.log(`✅ Limpieza completada. ${eliminadas} preguntas eliminadas.`);
  }
}