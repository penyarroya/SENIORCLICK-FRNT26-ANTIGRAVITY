// // services/lesson-progress.service.ts
// import { Injectable } from '@angular/core';
// import { firstValueFrom } from 'rxjs';
// import { UserProgressService } from '../../../services/maintinance/userProgress/user-progress-maintenance.service';
// import { EnrollmentService } from '../../../services/maintinance/enrollments/enrollment.service';

// @Injectable({ providedIn: 'root' })
// export class LessonProgressService {
//   private enrollmentId: number | null = null;
//   private currentProgressId: number | null = null;
//   private totalTimeSpent: number = 0;
//   private sessionStartTime: number = Date.now();

//   constructor(
//     private progressService: UserProgressService,
//     private enrollmentService: EnrollmentService
//   ) {}

//   async getEnrollmentId(userId: number, projectId: number): Promise<number | null> {
//     try {
//       const response = await firstValueFrom(
//         this.enrollmentService.search({ userId, projectId }, 0, 1)
//       );
//       this.enrollmentId = response.content?.[0]?.id ?? null;
//       return this.enrollmentId;
//     } catch (error) {
//       console.error('Error obteniendo enrollment:', error);
//       return null;
//     }
//   }

//   async loadProgress(pageId: number): Promise<{ progressPercentage: number; timeSpent: number; progressId: number | null }> {
//     if (!this.enrollmentId) return { progressPercentage: 0, timeSpent: 0, progressId: null };
    
//     try {
//       const progressPage = await firstValueFrom(
//         this.progressService.findByEnrollmentId(this.enrollmentId, 0, 1000)
//       );
//       const progress = progressPage.content.find((p: any) => p.pageId === pageId);
      
//       if (progress) {
//         this.currentProgressId = progress.id ?? null;
//         this.totalTimeSpent = progress.timeSpent ?? 0;
//         return {
//           progressPercentage: progress.progressPercentage ?? 0,
//           timeSpent: progress.timeSpent ?? 0,
//           progressId: progress.id ?? null
//         };
//       }
//     } catch (err) {
//       console.error('Error cargando progreso', err);
//     }
    
//     return { progressPercentage: 0, timeSpent: 0, progressId: null };
//   }

//   async saveProgress(pageId: number, percentage: number): Promise<number | null> {
//     if (!this.enrollmentId) return null;
    
//     const now = Date.now();
//     const elapsedSeconds = Math.floor((now - this.sessionStartTime) / 1000);
//     if (elapsedSeconds > 0) this.totalTimeSpent += elapsedSeconds;
//     this.sessionStartTime = now;
    
//     // ✅ CORREGIDO: Usar el tipo literal exacto
//     const status: "COMPLETED" | "STARTED" = percentage === 100 ? "COMPLETED" : "STARTED";
    
//     const progressData = {
//       enrollmentId: this.enrollmentId,
//       pageId: pageId,
//       status: status,  // ← Ahora es "COMPLETED" | "STARTED"
//       timeSpentSeconds: this.totalTimeSpent,
//       lastAccess: new Date().toISOString(),
//       enrollmentProgress: percentage
//     };

//     if (this.currentProgressId) {
//       await firstValueFrom(this.progressService.update(this.currentProgressId, progressData));
//       return this.currentProgressId;
//     } else {
//       const saved = await firstValueFrom(this.progressService.save(progressData));
//       this.currentProgressId = saved?.id ?? null;
//       return this.currentProgressId;
//     }
//   }

//   resetSessionTime(): void {
//     this.sessionStartTime = Date.now();
//   }

//   getTotalTimeSpent(): number {
//     return this.totalTimeSpent;
//   }

//   // ✅ Agrega este método público
//   public hasEnrollmentId(): boolean {
//     return this.enrollmentId !== null;
//   }

//   // ✅ 
//   // lesson-progress.service.ts
//   async updateMotivation(progressId: number, data: { motivationMessage: string }): Promise<void> {
//     try {
//       await firstValueFrom(this.progressService.update(progressId, data));
//     } catch (error) {
//       console.error('Error actualizando motivación:', error);
//       throw error;
//     }
//   }

//   // Método para obtener el enrollmentId si es necesario
//   async getCurrentEnrollmentId(): Promise<number | null> {
//     return this.enrollmentId;
//   }
// }












// services/maintinance/lessons/lesson-progress.service.ts
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UserProgressService } from '../../../services/maintinance/userProgress/user-progress-maintenance.service';
import { EnrollmentService } from '../../../services/maintinance/enrollments/enrollment.service';
import { UserProgressBackend } from '../../../models/mantinace/lessons/lesson-model';

@Injectable({ providedIn: 'root' })
export class LessonProgressService {
  private enrollmentId: number | null = null;
  private currentProgressId: number | null = null;
  private totalTimeSpent: number = 0;
  private sessionStartTime: number = Date.now();

  constructor(
    private progressService: UserProgressService,
    private enrollmentService: EnrollmentService
  ) {}

  async getEnrollmentId(userId: number, projectId: number): Promise<number | null> {
    try {
      const response = await firstValueFrom(
        this.enrollmentService.search({ userId, projectId }, 0, 1)
      );
      this.enrollmentId = response.content?.[0]?.id ?? null;
      return this.enrollmentId;
    } catch (error) {
      console.error('Error obteniendo enrollment:', error);
      return null;
    }
  }


  //
  async loadProgress(pageId: number): Promise<{ 
    progressPercentage: number; 
    timeSpent: number; 
    progressId: number | null;
    status: 'STARTED' | 'COMPLETED';
  }> {
    if (!this.enrollmentId) return { 
      progressPercentage: 0, 
      timeSpent: 0, 
      progressId: null,
      status: 'STARTED' 
    };
    
    try {
      const progressPage = await firstValueFrom(
        this.progressService.findByEnrollmentId(this.enrollmentId, 0, 1000)  // ✅ progressService, no userProgressService
      );
      const progress = progressPage.content.find((p: any) => p.pageId === pageId);
      
      if (progress) {
        this.currentProgressId = progress.id ?? null;
        this.totalTimeSpent = progress.timeSpentSeconds ?? 0;
        
        const timeSpentMinutes = Math.floor(progress.timeSpentSeconds / 60);
        
        return {
          progressPercentage: progress.enrollmentProgress ?? 0,
          timeSpent: timeSpentMinutes,
          progressId: progress.id ?? null,
          status: progress.status ?? 'STARTED'
        };
      }
    } catch (err) {
      console.error('Error cargando progreso', err);
    }
    
    return { 
      progressPercentage: 0, 
      timeSpent: 0, 
      progressId: null,
      status: 'STARTED'
    };
  }

  //
  async saveProgressWithStatus(
    pageId: number, 
    percentage: number, 
    status: 'STARTED' | 'COMPLETED'
  ): Promise<number | null> {
    if (!this.enrollmentId) return null;
    
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - this.sessionStartTime) / 1000);
    if (elapsedSeconds > 0) this.totalTimeSpent += elapsedSeconds;
    this.sessionStartTime = now;
    
    const progressData = {
      enrollmentId: this.enrollmentId,
      pageId: pageId,
      status: status,  // ← Usar el status que recibe por parámetro
      timeSpentSeconds: this.totalTimeSpent,
      lastAccess: new Date().toISOString(),
      enrollmentProgress: percentage
    };

    console.log('📤 Guardando progreso con estado:', status, 'porcentaje:', percentage);

    if (this.currentProgressId) {
      await firstValueFrom(this.progressService.update(this.currentProgressId, progressData));
      return Math.floor(this.totalTimeSpent / 60);
    } else {
      const saved = await firstValueFrom(this.progressService.save(progressData));
      this.currentProgressId = saved?.id ?? null;
      return Math.floor(this.totalTimeSpent / 60);
    }
  }


  // services/maintinance/lessons/lesson-progress.service.ts
  async saveProgress(pageId: number, percentage: number): Promise<number | null> {
    if (!this.enrollmentId) return null;
    
    // ✅ Verificar estado actual
    const currentProgress = await this.loadProgress(pageId);
    
    // ✅ Si el usuario marcó manualmente COMPLETED, respetar su decisión
    if (currentProgress.status === 'COMPLETED' && percentage !== 100) {
      console.log('⚠️ Lección marcada manualmente como COMPLETED, no se cambia a STARTED automáticamente');
      return currentProgress.timeSpent;
    }
    
    // Si ya está COMPLETED, no acumular más tiempo
    if (currentProgress.status === 'COMPLETED') {
      console.log('✅ Lección ya completada - No se acumula más tiempo');
      return currentProgress.timeSpent;
    }
    
    // ... resto del código normal para STARTED
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - this.sessionStartTime) / 1000);
    if (elapsedSeconds > 0) this.totalTimeSpent += elapsedSeconds;
    this.sessionStartTime = now;
    
    const status: "COMPLETED" | "STARTED" = percentage === 100 ? "COMPLETED" : "STARTED";
    
    const progressData = {
      enrollmentId: this.enrollmentId,
      pageId: pageId,
      status: status,
      timeSpentSeconds: this.totalTimeSpent,
      lastAccess: new Date().toISOString(),
      enrollmentProgress: percentage
    };

    if (this.currentProgressId) {
      await firstValueFrom(this.progressService.update(this.currentProgressId, progressData));
      return Math.floor(this.totalTimeSpent / 60);
    } else {
      const saved = await firstValueFrom(this.progressService.save(progressData));
      this.currentProgressId = saved?.id ?? null;
      return Math.floor(this.totalTimeSpent / 60);
    }
  }


  // ✅ NUEVO MÉTODO: Verificar si está completada
  async isCompleted(pageId: number): Promise<boolean> {
    const progress = await this.loadProgress(pageId);
    return progress.status === 'COMPLETED';
  }

  // ✅ CORREGIR getTotalTimeSpent - Devuelve minutos
  getTotalTimeSpent(): number {
    return Math.floor(this.totalTimeSpent / 60); // Convertir segundos a minutos
  }

  // ✅ NUEVO MÉTODO para depuración
  getTotalTimeSpentSeconds(): number {
    return this.totalTimeSpent;
  }

  //
  resetSessionTime(): void {
    this.sessionStartTime = Date.now();
  }

  // getTotalTimeSpent(): number {
  //   return Math.ceil(this.totalTimeSpent / 60);
  // }

  public hasEnrollmentId(): boolean {
    return this.enrollmentId !== null;
  }

  // ✅ CORREGIDO: El parámetro es un objeto, no una string directa
  async updateMotivation(progressId: number, motivationMessage: string): Promise<void> {
    try {
      // ✅ Usar el método específico del servicio
      await firstValueFrom(this.progressService.updateMotivation(progressId, motivationMessage));
      console.log('✅ Motivación actualizada:', motivationMessage);
    } catch (error) {
      console.error('Error actualizando motivación:', error);
      throw error;
    }
  }

  async getCurrentEnrollmentId(): Promise<number | null> {
    return this.enrollmentId;
  }
  
  getCurrentProgressId(): number | null {
    return this.currentProgressId;
  }
}