import { Component, OnInit, inject, Inject, PLATFORM_ID, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, forkJoin, firstValueFrom } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';

// Angular Material
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

// Componentes hijos
import { LessonToolbarComponent } from './components/lesson-toolbar/lesson-toolbar.component';
import { LessonFooterComponent } from './components/lesson-footer/lesson-footer.component';
import { LessonAudioComponent } from './components/lesson-audio/lesson-audio.component';
import { LessonContentComponent } from "./components/lesson-content/lesson-content.component";
import { LessonResourcesComponent } from './components/lesson-resources/lesson-resources.component';
import { LessonProgressComponent } from './components/lesson-progress/lesson-progress.component';
import { LessonContributionsComponent } from './components/lesson-contributions/lesson-contributions.component';
import { LessonQuestionsComponent } from './components/lesson-questions/lesson-questions.component';
import { AuthService } from '../../../core/auth/services/auth.service';
import { LessonResource, LessonContribution, LessonData, LessonQuestion, LessonAnswer, CleanedHtmlResult } from '../../../features/models/mantinace/lessons/lesson-model';
import { CommentService } from '../../../features/services/maintinance/comments/comment.service';
import { ContributionService } from '../../../features/services/maintinance/contributions/contributions.service';
import { LessonAIService } from '../../../features/services/maintinance/lessons/lesson-ai.service';
import { LessonDuplicateService } from '../../../features/services/maintinance/lessons/lesson-duplicate.service';
import { LessonPDFService } from '../../../features/services/maintinance/lessons/lesson-pdf.service';
import { LessonProgressService } from '../../../features/services/maintinance/lessons/lesson-progress.service';
import { LessonStateService } from '../../../features/services/maintinance/lessons/lesson-state.service';
import { PageService } from '../../../features/services/maintinance/pages/page.service';
import { ResourceService } from '../../../features/services/maintinance/resources/resource.service';
import { UserProgressService } from '../../../features/services/maintinance/userProgress/user-progress-maintenance.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/dialogs/confirm-dialog/confirm-dialog.component';

// Servicios

@Component({
  selector: 'app-lesson-viewer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatTabsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    // Componentes hijos
    LessonToolbarComponent,
    LessonFooterComponent,
    LessonAudioComponent,
    LessonContentComponent,
    LessonResourcesComponent,
    LessonProgressComponent,
    LessonContributionsComponent,
    LessonQuestionsComponent,
  ],
  templateUrl: './lesson-viewer.component.html',
  styleUrls: ['./lesson-viewer.component.scss']
})
export class LessonViewerComponent implements OnInit {
  private destroy$ = new Subject<void>();
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pageService = inject(PageService);
  private resourceService = inject(ResourceService);
  private commentService = inject(CommentService);
  private contributionService = inject(ContributionService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private progressService = inject(LessonProgressService);
  private userProgressService = inject(UserProgressService);
  private aiService = inject(LessonAIService);
  private duplicateService = inject(LessonDuplicateService);
  private pdfService = inject(LessonPDFService);
  
  // Estado compartido
  protected state = inject(LessonStateService);
  
  isBrowser: boolean;

  //
  private isUserActive: boolean = true;
  private isTabVisible: boolean = true;
  private inactivityTimer: any;
  
  private pagesList: any[] = [];
  private currentIndex = -1;
  private timeoutGuardar: any;
  private guardadoInterval: any;
  private resizeListener: (() => void) | null = null;
  private timeTrackingInterval: any; //


  @ViewChild(LessonContributionsComponent) contributionsComponent!: LessonContributionsComponent;


  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  //
  // async ngOnInit(): Promise<void> {
  //   if (this.isBrowser) {
  //     const userId = this.authService.getUserId();
  //     this.state.currentUserId.set(userId);
      
  //     // ✅ OBTENER EL ROL DEL USUARIO DEL SERVICIO
  //     const user = this.authService.currentUser();
  //     let userRole = 'LEARNER'; // valor por defecto
      
  //     if (user) {
  //       // Si el usuario tiene propiedad 'roles'
  //       if (user.roles) {
  //         userRole = typeof user.roles === 'string' ? user.roles : user.roles[0];
  //       }
  //       // Si el usuario tiene propiedad 'role'
  //       else if ((user as any).role) {
  //         userRole = (user as any).role;
  //       }
  //       // Si el usuario tiene propiedad 'rol'
  //       else if ((user as any).rol) {
  //         userRole = (user as any).rol;
  //       }
  //     }
      
  //     this.state.currentUserRole.set(userRole);
  //     console.log('👤 Rol del usuario:', userRole);
  //     console.log('👤 ID del usuario:', userId);
      
  //     this.resizeListener = () => this.checkScreenSize();
  //     window.addEventListener('resize', this.resizeListener);
  //     this.progressService.resetSessionTime();
      
  //     // ✅ INICIAR TRACKING DE TIEMPO (CADA 60 SEGUNDOS)
  //     this.iniciarTrackingTiempo();
  //   }
    
  //   const paginaId = this.route.snapshot.paramMap.get('paginaId');
  //   let proyectoIdStr = this.route.parent?.snapshot.paramMap.get('proyectoId');
  //   const subtemaId = this.route.snapshot.queryParamMap.get('sub');
    
  //   if (proyectoIdStr === 'null' || proyectoIdStr === 'undefined' || !proyectoIdStr) {
  //     proyectoIdStr = null;
  //   }
    
  //   const proyectoIdNum = proyectoIdStr ? +proyectoIdStr : NaN;
    
  //   if (paginaId && !isNaN(proyectoIdNum) && proyectoIdNum > 0) {
  //     const userId = this.authService.getUserId();
  //     if (userId) {
  //       await this.progressService.getEnrollmentId(userId, proyectoIdNum);
  //     }
  //     this.cargarLeccion(+paginaId, subtemaId ? +subtemaId : undefined);
  //   } else {
  //     console.error('Faltan parámetros o son inválidos');
  //     this.state.isLoading.set(false);
  //     this.intentarObtenerProyectoIdAlternativo();
  //   }
  // }

  //
  async ngOnInit(): Promise<void> {
    if (this.isBrowser) {
      const userId = this.authService.getUserId();
      this.state.currentUserId.set(userId);
      
      // ✅ OBTENER EL ROL DEL USUARIO DEL SERVICIO
      const user = this.authService.currentUser();
      let userRole = 'LEARNER'; // valor por defecto
      
      if (user) {
        // Si el usuario tiene propiedad 'roles'
        if (user.roles) {
          userRole = typeof user.roles === 'string' ? user.roles : user.roles[0];
        }
        // Si el usuario tiene propiedad 'role'
        else if ((user as any).role) {
          userRole = (user as any).role;
        }
        // Si el usuario tiene propiedad 'rol'
        else if ((user as any).rol) {
          userRole = (user as any).rol;
        }
      }
      
      this.state.currentUserRole.set(userRole);
      console.log('👤 Rol del usuario:', userRole);
      console.log('👤 ID del usuario:', userId);
      
      this.resizeListener = () => this.checkScreenSize();
      window.addEventListener('resize', this.resizeListener);
      this.progressService.resetSessionTime();
      
      // ✅ INICIAR TRACKING DE TIEMPO (CADA 30 SEGUNDOS)
      this.iniciarTrackingTiempo();
      
      // ✅ NUEVO: CONFIGURAR DETECCIÓN DE INACTIVIDAD Y VISIBILIDAD
      this.setupActivityTracking();
      this.setupVisibilityTracking();
    }
    
    const paginaId = this.route.snapshot.paramMap.get('paginaId');
    let proyectoIdStr = this.route.parent?.snapshot.paramMap.get('proyectoId');
    const subtemaId = this.route.snapshot.queryParamMap.get('sub');
      
    if (proyectoIdStr === 'null' || proyectoIdStr === 'undefined' || !proyectoIdStr) {
      proyectoIdStr = null;
    }
      
    const proyectoIdNum = proyectoIdStr ? +proyectoIdStr : NaN;
      
    if (paginaId && !isNaN(proyectoIdNum) && proyectoIdNum > 0) {
      const userId = this.authService.getUserId();
      if (userId) {
        await this.progressService.getEnrollmentId(userId, proyectoIdNum);
      }
      this.cargarLeccion(+paginaId, subtemaId ? +subtemaId : undefined);
    } else {
      console.error('Faltan parámetros o son inválidos');
      this.state.isLoading.set(false);
      this.intentarObtenerProyectoIdAlternativo();
    }
  }

  //
  private checkScreenSize(): void {
    if (this.isBrowser) {
      // Lógica responsive si es necesaria
    }
  }

  private cargarLeccion(paginaId: number, subtemaId?: number): void {
    this.state.isLoading.set(true);
    
    const page$ = this.pageService.findById(paginaId);
    const resources$ = this.resourceService.findByPageId(paginaId, 0, 100);
    const comments$ = this.commentService.findByPageId(paginaId, 0, 100);
    const contributions$ = this.contributionService.findByPageId(paginaId, 0, 100);

    if (subtemaId) {
      const pagesList$ = this.pageService.findBySubtopicId(subtemaId, 0, 100);
      forkJoin([page$, resources$, comments$, contributions$, pagesList$])
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: ([page, resourcesRes, commentsRes, contributionsRes, pagesRes]) => {
            this.procesarDatos(page, resourcesRes, commentsRes, contributionsRes, pagesRes);
          },
          error: () => this.state.isLoading.set(false)
        });
    } else {
      forkJoin([page$, resources$, comments$, contributions$])
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: ([page, resourcesRes, commentsRes, contributionsRes]) => {
            this.procesarDatos(page, resourcesRes, commentsRes, contributionsRes, null);
          },
          error: () => this.state.isLoading.set(false)
        });
    }
  }
 
  // Método para procesar los datos obtenidos de las APIs
  // private async procesarDatos(
  //   page: any,
  //   resourcesRes: any,
  //   commentsRes: any,
  //   contributionsRes: any,
  //   pagesRes: any | null
  // ): Promise<void> {
  //   if (pagesRes) {
  //     this.pagesList = pagesRes.content || [];
  //     this.currentIndex = this.pagesList.findIndex(p => p.id === page.id);
  //     this.state.hasPrevious.set(this.currentIndex > 0);
  //     this.state.hasNext.set(this.currentIndex < this.pagesList.length - 1);
  //   }
    
  //   const audioUrl = this.extractAudioUrlFromHtml(page.content);
  //   const { cleanedHtml, headerTitle, headerSubtitle } = this.cleanHtmlContent(page.content);

  //   const resources: LessonResource[] = (resourcesRes.content || []).map((r: any) => ({
  //     id: r.id,
  //     title: r.title,
  //     type: this.mapResourceType(r.type),
  //     url: r.url,
  //     order: r.order || 0,
  //     description: r.description
  //   }));


  //   // 🔍 LOGS PARA DEPURAR (añadir aquí)
  //   console.log('🔍 Comentarios RAW completos:', JSON.parse(JSON.stringify(commentsRes.content)));
  //   console.log('🔍 Primer comentario:', commentsRes.content?.[0]);
  //   console.log('🔍 parentId del primer comentario:', commentsRes.content?.[0]?.parentId);
  //   console.log('🔍 parent del primer comentario:', commentsRes.content?.[0]?.parent);



  //   // 🔍 LOGS PARA DEPURAR - AÑADIR AQUÍ
  // console.log('🔍 DATOS DE COMENTARIOS RAW:', JSON.parse(JSON.stringify(commentsRes.content)));
  // commentsRes.content?.forEach((c: any) => {
  //   console.log(`📝 Comentario ID ${c.id}: parentId = ${c.parentId}, userId = ${c.userId}`);
  // });



  //   const questions = this.buildQuestionHierarchy(commentsRes.content || []);
  //   const contributions: LessonContribution[] = (contributionsRes.content || [])
  //     .filter((cont: any) => cont.activo === true)  // ✅ Solo contribuciones activas
  //     .map((cont: any) => ({
  //       id: cont.id,
  //       type: cont.type as LessonContribution['type'],
  //       content: cont.content,
  //       author: cont.authorName || cont.author || 'Anónimo',
  //       authorId: cont.userId || cont.authorId || 0,
  //       status: cont.status as LessonContribution['status'],
  //       createdAt: new Date(cont.createdAt)
  //     }));

  //   let lessonData: LessonData = {
  //     id: page.id,
  //     title: page.title,
  //     content: cleanedHtml,
  //     author: page.author || 'Autor',
  //     audioUrl: audioUrl,
  //     headerTitle: headerTitle,
  //     headerSubtitle: headerSubtitle,
  //     resources: resources,
  //     questions: questions,
  //     contributions: contributions,
  //     progress: {
  //       status: 'in_progress',
  //       timeSpent: 0,
  //       lastAccess: new Date(),
  //       motivation: 3
  //     }
  //   };

  //   let savedScrollProgress = 0;
    
  //   if (this.isBrowser && await this.progressService.hasEnrollmentId()) {  
  //     const progressFromService = await this.progressService.loadProgress(page.id);
  //     savedScrollProgress = progressFromService.progressPercentage;
  //     const isPageCompleted = savedScrollProgress === 100;
      
  //     this.state.isCompleted.set(isPageCompleted);
  //     this.state.scrollProgress.set(savedScrollProgress);
      
  //     lessonData.progress = {
  //       status: isPageCompleted ? 'completed' : 'in_progress',
  //       timeSpent: progressFromService.timeSpent,
  //       lastAccess: new Date(),
  //       motivation: lessonData.progress?.motivation ?? 3  // ← Corregido
  //     };
  //   }
    
  //   this.state.updateLesson(lessonData);
    
  //   if (this.isBrowser) {
  //     this.iniciarIntervaloGuardado();
  //   }
  // }



  private async procesarDatos(
    page: any,
    resourcesRes: any,
    commentsRes: any,
    contributionsRes: any,
    pagesRes: any | null
  ): Promise<void> {
    
    // Extraer audio del HTML
    const audioUrl = this.extractAudioUrlFromHtml(page.content);
    
    // Limpiar HTML y extraer headers
    const { cleanedHtml, headerTitle, headerSubtitle } = this.cleanHtmlContent(page.content);
    
    // Procesar recursos
    const resources: LessonResource[] = (resourcesRes.content || []).map((r: any) => ({
      id: r.id,
      title: r.title,
      type: this.mapResourceType(r.type),
      url: r.url,
      order: r.order || 0,
      description: r.description
    }));
    
    // ✅ OBTENER comentarios originales
    const comentariosOriginales = commentsRes.content || [];
    
    // ✅ LIMPIAR preguntas inactivas antiguas (await aquí)
    const comentariosFiltrados = await this.limpiarPreguntasInactivasAntiguas(comentariosOriginales);
    
    // ✅ Procesar preguntas con los comentarios YA FILTRADOS
    const questions = this.buildQuestionHierarchy(comentariosFiltrados);
    
    // Procesar contribuciones
    const contributions: LessonContribution[] = (contributionsRes.content || [])
      .filter((cont: any) => cont.activo === true)
      .map((cont: any) => ({
        id: cont.id,
        type: cont.type as LessonContribution['type'],
        content: cont.content,
        author: cont.authorName || cont.author || 'Anónimo',
        authorId: cont.userId || cont.authorId || 0,
        status: cont.status as LessonContribution['status'],
        createdAt: new Date(cont.createdAt)
      }));
    
    // Procesar lista de páginas (para navegación)
    if (pagesRes) {
      this.pagesList = pagesRes.content || [];
      this.currentIndex = this.pagesList.findIndex(p => p.id === page.id);
      this.state.hasPrevious.set(this.currentIndex > 0);
      this.state.hasNext.set(this.currentIndex < this.pagesList.length - 1);
    }
    
    // Crear lessonData
    let lessonData: LessonData = {
      id: page.id,
      title: page.title,
      content: cleanedHtml,
      author: page.author || 'Autor',
      audioUrl: audioUrl,
      headerTitle: headerTitle,
      headerSubtitle: headerSubtitle,
      resources: resources,
      questions: questions,  // ✅ Ahora es LessonQuestion[]
      contributions: contributions,
      progress: {
        status: 'not_started',
        timeSpent: 0,
        lastAccess: new Date(),
        motivation: 3
      }
    };

    let savedScrollProgress = 0;
    
    if (this.isBrowser && await this.progressService.hasEnrollmentId()) {  
      const progressFromService = await this.progressService.loadProgress(page.id);
      savedScrollProgress = progressFromService.progressPercentage;
      const isPageCompleted = progressFromService.status === 'COMPLETED';

      this.state.isCompleted.set(isPageCompleted);
      this.state.scrollProgress.set(savedScrollProgress);
      
      let savedMotivation = 3;
      try {
        const fullProgress = await this.getFullProgress(page.id);
        if (fullProgress && fullProgress.motivationMessage) {
          savedMotivation = this.convertMotivationMessageToNumber(fullProgress.motivationMessage);
        }
      } catch (error) {
        console.error('Error cargando motivación:', error);
      }
      
      lessonData.progress = {
        status: isPageCompleted ? 'completed' : (progressFromService.timeSpent > 0 ? 'in_progress' : 'not_started'),
        timeSpent: progressFromService.timeSpent,
        lastAccess: new Date(),
        motivation: savedMotivation
      };
    }
    
    this.state.updateLesson(lessonData);
    
    if (this.isBrowser) {
      this.iniciarIntervaloGuardado();
    }
  }

  // ✅ Método de limpieza (retorna any[], no Promise<any[]>)
  private async limpiarPreguntasInactivasAntiguas(comments: any[]): Promise<any[]> {
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - 30); // 30 días
    
    // Identificar preguntas a eliminar
    const preguntasAEliminar = comments.filter(comment => {
      const esPregunta = !comment.parentId && !comment.parent?.id;
      
      // Verificar si tiene respuestas
      const tieneRespuestas = (comment.repliesCount && comment.repliesCount > 0) || 
                            (comment.replies && comment.replies.length > 0);
      
      const sinRespuestas = !tieneRespuestas;
      const esAntigua = new Date(comment.createdAt) < fechaLimite;
      
      // ✅ Eliminar: es pregunta + sin respuestas + más de 30 días
      // ✅ No importa si active es true o false
      return esPregunta && sinRespuestas && esAntigua;
    });
    
    console.log(`🔍 Encontradas ${preguntasAEliminar.length} preguntas para limpiar (sin respuestas > 30 días)`);
    
    let eliminadas = 0;
    for (const pregunta of preguntasAEliminar) {
      try {
        await firstValueFrom(this.commentService.deleteById(pregunta.id));
        console.log(`🗑️ Pregunta ${pregunta.id} eliminada automáticamente (sin respuestas > 30 días)`);
        eliminadas++;
      } catch (error) {
        console.error(`Error eliminando pregunta ${pregunta.id}:`, error);
      }
    }
    
    if (eliminadas > 0) {
      console.log(`✅ Limpieza automática completada: ${eliminadas} preguntas eliminadas`);
      // Retornar comentarios filtrados (sin las preguntas eliminadas)
      return comments.filter(c => !preguntasAEliminar.includes(c));
    }
    
    return comments;
  }

  // ✅ QUÉDATE CON ESTE (síncrono, sin async)
  private buildQuestionHierarchy(comments: any[]): LessonQuestion[] {
    if (!comments || !Array.isArray(comments)) return [];

    // Solo mostrar preguntas activas (no eliminadas)
    const activeComments = comments.filter(c => c.activo !== false && c.active !== false);
    
    const questionsMap = new Map<number, LessonQuestion>();
    const repliesMap = new Map<number, LessonAnswer[]>();
    
    for (const comment of activeComments) {
      const parentId = comment.parentId || comment.parent?.id;
      
      if (!parentId) {
        questionsMap.set(comment.id, {
          id: comment.id,
          content: comment.content,
          author: comment.authorName || comment.author || 'Usuario',
          authorId: comment.userId,
          createdAt: new Date(comment.createdAt),
          resolved: comment.resolved || false,
          replies: []
        });
      } else {
        if (!repliesMap.has(parentId)) repliesMap.set(parentId, []);
        repliesMap.get(parentId)!.push({
          id: comment.id,
          content: comment.content,
          author: comment.authorName || comment.author || 'Usuario',
          authorId: comment.userId,
          createdAt: new Date(comment.createdAt),
          parentId: parentId
        });
      }
    }
    
    for (const [questionId, replies] of repliesMap) {
      const question = questionsMap.get(questionId);
      if (question) {
        question.replies = replies.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      }
    }
    
    return Array.from(questionsMap.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }


  // Método auxiliar para mapear tipo de recurso 
  private mapResourceType(tipo: string): LessonResource['type'] {
    const types: Record<string, LessonResource['type']> = {
      'pdf': 'pdf',
      'video': 'video',
      'image': 'image',
      'link': 'link',
      'audio': 'audio'
    };
    return types[tipo?.toLowerCase()] || 'link';
  }

  //
  private async getFullProgress(pageId: number): Promise<any> {
    if (!this.progressService.hasEnrollmentId()) return null;
    
    try {
      const enrollmentId = await this.progressService.getCurrentEnrollmentId();
      if (!enrollmentId) return null;
      
      // ✅ CORREGIDO: Usar userProgressService en lugar de progressService
      const progressPage = await firstValueFrom(
        this.userProgressService.findByEnrollmentId(enrollmentId, 0, 1000)
      );
      
      return progressPage.content.find((p: any) => p.pageId === pageId);
    } catch (error) {
      console.error('Error obteniendo progreso completo:', error);
      return null;
    }
  }

  // Helper para convertir mensaje a número
  private convertMotivationMessageToNumber(message: string): number {
    const map: Record<string, number> = {
      'Muy difícil': 1,
      'Difícil': 2,
      'Adecuado': 3,
      'Fácil': 4,
      'Muy fácil': 5
    };
    return map[message] || 3;
  }






  // ==================== MÉTODOS AUXILIARES ====================
  private setupActivityTracking(): void {
    // Resetear inactividad al interactuar
    const resetInactivity = () => {
      if (!this.isUserActive) {
        this.isUserActive = true;
        this.progressService.resetSessionTime();
        console.log('👋 Usuario activo nuevamente - Reanudando tracking');
      }
      
      // Reiniciar timer de inactividad
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = setTimeout(() => {
        if (this.isUserActive) {
          this.isUserActive = false;
          console.log('😴 Usuario inactivo por 5 minutos - Pausando acumulación de tiempo');
        }
      }, 5 * 60 * 1000); // 5 minutos
    };
    
    // Eventos que indican actividad
    const events = ['mousemove', 'click', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, resetInactivity);
    });
    
    // Iniciar timer
    resetInactivity();
  }

  //
  private setupVisibilityTracking(): void {
    document.addEventListener('visibilitychange', () => {
      this.isTabVisible = !document.hidden;
      
      if (this.isTabVisible) {
        this.progressService.resetSessionTime();
        console.log('📱 Pestaña visible - Reanudando tracking');
      } else {
        console.log('📱 Pestaña oculta - Pausando acumulación de tiempo');
      }
    });
  }

    private iniciarIntervaloGuardado(): void {
      if (!this.isBrowser || this.guardadoInterval) return;
      
      this.guardadoInterval = setInterval(() => {
        if (this.state.lesson()?.id) {
          this.guardarProgreso(this.state.lesson()!.id, this.state.scrollProgress());
        }
      }, 30000);
    }

    // private guardarProgreso(pageId: number, percentage: number): void {
    //   if (!this.isBrowser) return;
      
    //   // ✅ SOLO guardar si el usuario está activo Y la pestaña está visible
    //   if (!this.isUserActive || !this.isTabVisible) {
    //     const razon = !this.isUserActive ? 'usuario inactivo' : 'pestaña oculta';
    //     console.log(`⏸️ No se guarda tiempo - ${razon}`);
    //     return;
    //   }
      
    //   // Si ya está completada, no guardar más tiempo
    //   if (this.state.isCompleted()) {
    //     console.log('✅ Lección completada - No se acumula más tiempo');
    //     return;
    //   }
      
    //   // Guardar progreso normalmente
    //   this.progressService.saveProgress(pageId, percentage).then((nuevoTiempoMinutos) => {
    //     if (nuevoTiempoMinutos !== null) {
    //       this.state.lesson.update(lesson => {
    //         if (lesson && lesson.progress) {
    //           return {
    //             ...lesson,
    //             progress: {
    //               ...lesson.progress,
    //               timeSpent: nuevoTiempoMinutos
    //             }
    //           };
    //         }
    //         return lesson;
    //       });
    //     }
    //   });
    // }

    private guardarProgreso(pageId: number, percentage: number): void {
      if (!this.isBrowser) return;
      
      // ✅ Si ya está completada, no guardar más tiempo
      if (this.state.isCompleted()) {
        console.log('✅ Lección completada - No se acumula más tiempo');
        return;
      }
      
      // Solo guardar si usuario activo y pestaña visible
      if (!this.isUserActive || !this.isTabVisible) {
        const razon = !this.isUserActive ? 'usuario inactivo' : 'pestaña oculta';
        console.log(`⏸️ No se guarda tiempo - ${razon}`);
        return;
      }
      
      // Guardar progreso normalmente
      this.progressService.saveProgress(pageId, percentage).then((nuevoTiempoMinutos) => {
        if (nuevoTiempoMinutos !== null) {
          this.state.lesson.update(lesson => {
            if (lesson && lesson.progress) {
              return {
                ...lesson,
                progress: {
                  ...lesson.progress,
                  timeSpent: nuevoTiempoMinutos
                }
              };
            }
            return lesson;
          });
        }
      });
    }


    //
    private extractAudioUrlFromHtml(html: string): string | null {
      if (!html) return null;
      const match = html.match(/<audio[^>]*>[\s\S]*?<source\s+src=["']([^"']+)["']/i);
      return match ? match[1] : null;
    }
    
    //
    private cleanHtmlContent(html: string): CleanedHtmlResult {
        if (!html) return { cleanedHtml: '', headerTitle: null, headerSubtitle: null };
        
        let headerTitle: string | null = null;
        let headerSubtitle: string | null = null;
        
        const stickyRegex = /<div[^>]*position:\s*sticky[^>]*>[\s\S]*?<h1[^>]*>(.*?)<\/h1>[\s\S]*?<h2[^>]*>(.*?)<\/h2>/i;
        const match = html.match(stickyRegex);
        
        if (match) {
            headerTitle = this.extractPlainText(match[1]);
            headerSubtitle = this.extractPlainText(match[2]);
        }
        
        let cleanedHtml = html.replace(/<div[^>]*position:\s*sticky[^>]*>[\s\S]*?<\/div>\s*(?=<p|$)/i, '');
        cleanedHtml = cleanedHtml.replace(/<div style="height:\s*0px;"><\/div>/, '');
        
        // 🔥 Correcciones para móvil
        cleanedHtml = cleanedHtml.replace(/margin:\s*-[^;]+;/g, 'margin: 0 0 20px 0;');
        cleanedHtml = cleanedHtml.replace(/padding:\s*50px;/g, 'padding: 20px;');
        cleanedHtml = cleanedHtml.replace(/font-size:\s*1\.35em;/g, 'font-size: 1em;');
        cleanedHtml = cleanedHtml.replace(/style="width:\s*\d+px;\s*height:\s*\d+px;/g, 'style="width: 100%; height: auto; max-width: 100%;"');
        
        cleanedHtml = cleanedHtml.trim();
        
        return { cleanedHtml, headerTitle, headerSubtitle };
    }



    //
    private extractPlainText(html: string): string {
      if (!html) return '';
      if (!this.isBrowser) return html.replace(/<[^>]*>/g, '');
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      return tempDiv.textContent || tempDiv.innerText || '';
    }

    //
  //   private buildQuestionHierarchy(comments: any[]): LessonQuestion[] {
  //   //
  //     if (!comments || !Array.isArray(comments)) return [];

  //     // ✅ Solo mostrar preguntas activas (no eliminadas)
  //      const activeComments = comments.filter(c => c.activo !== false && c.active !== false);

    
  //   //const activeComments = comments.filter(c => c.activo !== false);
  //   const questionsMap = new Map<number, LessonQuestion>();
  //   const repliesMap = new Map<number, LessonAnswer[]>();
    
  //   activeComments.forEach(comment => {
  //     // 🔥 NORMALIZAR: probar diferentes formas de obtener parentId
  //     const parentId = comment.parentId || comment.parent?.id;
      
  //     console.log(`🔍 Comentario ${comment.id}: parentId = ${parentId}`);
      
  //     if (!parentId) {
  //       questionsMap.set(comment.id, {
  //         id: comment.id,
  //         content: comment.content,
  //         author: comment.authorName || comment.author || 'Usuario',
  //         authorId: comment.userId,
  //         createdAt: new Date(comment.createdAt),
  //         resolved: comment.resolved || false,
  //         replies: []
  //       });
  //     } else {
  //       if (!repliesMap.has(parentId)) repliesMap.set(parentId, []);
  //       repliesMap.get(parentId)!.push({
  //         id: comment.id,
  //         content: comment.content,
  //         author: comment.authorName || comment.author || 'Usuario',
  //         authorId: comment.userId,
  //         createdAt: new Date(comment.createdAt),
  //         parentId: parentId
  //       });
  //     }
  //   });
    
  //   for (const [questionId, replies] of repliesMap) {
  //     const question = questionsMap.get(questionId);
  //     if (question) {
  //       question.replies = replies.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  //     } else {
  //       console.log(`⚠️ No se encontró la pregunta ${questionId} para las respuestas`);
  //     }
  //   }
    
  //   return Array.from(questionsMap.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  // }



  // //
  // private async buildQuestionHierarchy(comments: any[]): Promise<LessonQuestion[]> {
  //   if (!comments || !Array.isArray(comments)) return [];

  //   // ✅ Solo mostrar preguntas activas (no eliminadas)
  //   const activeComments = comments.filter(c => c.activo !== false && c.active !== false);
    
  //   const questionsMap = new Map<number, LessonQuestion>();
  //   const repliesMap = new Map<number, LessonAnswer[]>();
    
  //   // ✅ FECHA LÍMITE: 30 días atrás
  //   const fechaLimite = new Date();
  //   fechaLimite.setDate(fechaLimite.getDate() - 30);
    
  //   let preguntasEliminadas = 0;
    
  //   for (const comment of activeComments) {
  //     const parentId = comment.parentId || comment.parent?.id;
      
  //     // ✅ Verificar si es una pregunta y cumple condición de borrado
  //     if (!parentId) {
  //       const fechaCreacion = new Date(comment.createdAt);
  //       const estaInactiva = comment.active === false;
  //       const esAntigua = fechaCreacion < fechaLimite;
        
  //       // ✅ Si está inactiva y tiene más de 30 días, borrar físicamente
  //       if (estaInactiva && esAntigua) {
  //         console.log(`🗑️ Eliminando pregunta ${comment.id} automáticamente (inactiva > 30 días)`);
  //         try {
  //           await firstValueFrom(this.commentService.deleteById(comment.id));
  //           preguntasEliminadas++;
  //           continue; // Saltar esta pregunta
  //         } catch (error) {
  //           console.error(`Error eliminando pregunta ${comment.id}:`, error);
  //           continue;
  //         }
  //       }
  //     }
      
  //     // Procesar comentarios normales (no eliminados)
  //     if (!parentId) {
  //       questionsMap.set(comment.id, {
  //         id: comment.id,
  //         content: comment.content,
  //         author: comment.authorName || comment.author || 'Usuario',
  //         authorId: comment.userId,
  //         createdAt: new Date(comment.createdAt),
  //         resolved: comment.resolved || false,
  //         replies: []
  //       });
  //     } else {
  //       if (!repliesMap.has(parentId)) repliesMap.set(parentId, []);
  //       repliesMap.get(parentId)!.push({
  //         id: comment.id,
  //         content: comment.content,
  //         author: comment.authorName || comment.author || 'Usuario',
  //         authorId: comment.userId,
  //         createdAt: new Date(comment.createdAt),
  //         parentId: parentId
  //       });
  //     }
  //   }
    
  //   // Agregar respuestas a las preguntas
  //   for (const [questionId, replies] of repliesMap) {
  //     const question = questionsMap.get(questionId);
  //     if (question) {
  //       question.replies = replies.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  //     }
  //   }
    
  //   if (preguntasEliminadas > 0) {
  //     console.log(`✅ Limpieza automática completada: ${preguntasEliminadas} preguntas eliminadas`);
  //   }
    
  //   return Array.from(questionsMap.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  // }





    private intentarObtenerProyectoIdAlternativo(): void {
      const match = this.router.url.match(/\/aprender\/(\d+)\/leccion/);
      if (match && match[1]) {
        const proyectoIdAlternativo = +match[1];
        if (!isNaN(proyectoIdAlternativo) && proyectoIdAlternativo > 0) {
          const userId = this.authService.getUserId();
          if (userId) this.progressService.getEnrollmentId(userId, proyectoIdAlternativo);
          const paginaId = this.route.snapshot.paramMap.get('paginaId');
          const subtemaId = this.route.snapshot.queryParamMap.get('sub');
          this.cargarLeccion(paginaId ? +paginaId : 0, subtemaId ? +subtemaId : undefined);
        }
      }
    }

    // ==================== MÉTODOS DE UI ====================

    // onScrollProgress(progress: number): void {
    //   this.state.scrollProgress.set(progress);
    //   if (this.timeoutGuardar) clearTimeout(this.timeoutGuardar);
    //   this.timeoutGuardar = setTimeout(() => {
    //     this.guardarProgreso(this.state.lesson()?.id ?? 0, progress);
    //   }, 500);
    // }


    onScrollProgress(progress: number): void {
      this.state.scrollProgress.set(progress);
      
      // ✅ NUEVO: Si llega al 100% y no está completada, marcar automáticamente
      if (progress === 100 && !this.state.isCompleted()) {
        console.log('🎉 Usuario llegó al 100% - Completando lección automáticamente');
        this.completeLessonAutomatically();
      }
      
      // Guardar progreso (cada 500ms después de dejar de hacer scroll)
      if (this.timeoutGuardar) clearTimeout(this.timeoutGuardar);
      this.timeoutGuardar = setTimeout(() => {
        this.guardarProgreso(this.state.lesson()?.id ?? 0, progress);
      }, 500);
    }

    //
    private async completeLessonAutomatically(): Promise<void> {
      const pageId = this.state.lesson()?.id ?? 0;
      
      if (!pageId) return;
      
      console.log('✅ Completando lección automáticamente por scroll al 100%');
      
      // Actualizar estado local
      this.state.isCompleted.set(true);
      this.state.scrollProgress.set(100);
      this.state.updateLessonStatus('completed');
      
      // Actualizar UI del progreso
      this.state.lesson.update(lesson => {
        if (lesson && lesson.progress) {
          return {
            ...lesson,
            progress: {
              ...lesson.progress,
              status: 'completed',
              timeSpent: lesson.progress.timeSpent,
              lastAccess: new Date()
            }
          };
        }
        return lesson;
      });
      
      // Guardar en backend como COMPLETED
      try {
        await this.progressService.saveProgressWithStatus(pageId, 100, 'COMPLETED');
        console.log('✅ Lección guardada como COMPLETED en backend');
      } catch (error) {
        console.error('Error guardando completado automático:', error);
      }
    }




    onBack(): void {
      if (this.isBrowser) this.guardarProgreso(this.state.lesson()?.id ?? 0, this.state.scrollProgress());
      
      let proyectoId = this.route.parent?.snapshot.paramMap.get('proyectoId');
      if (!proyectoId || proyectoId === 'null') {
        const match = this.router.url.match(/\/aprender\/(\d+)/);
        proyectoId = match ? match[1] : null;
      }
      
      if (proyectoId && proyectoId !== 'null') {
        this.router.navigate([`/aprender/${proyectoId}`], { queryParams: this.route.snapshot.queryParams });
      } else {
        this.router.navigate(['/explorar']);
      }
    }

    onPrevious(): void {
      if (this.isBrowser) this.guardarProgreso(this.state.lesson()?.id ?? 0, this.state.scrollProgress());
      if (this.currentIndex > 0) {
        const prevPage = this.pagesList[this.currentIndex - 1];
        const proyectoId = this.route.snapshot.paramMap.get('proyectoId');
        this.router.navigate([`/aprender/${proyectoId}/leccion/${prevPage.id}`], { queryParams: this.route.snapshot.queryParams });
      }
    }

    onNext(): void {
      if (this.isBrowser) this.guardarProgreso(this.state.lesson()?.id ?? 0, this.state.scrollProgress());
      if (this.currentIndex < this.pagesList.length - 1) {
        const nextPage = this.pagesList[this.currentIndex + 1];
        const proyectoId = this.route.snapshot.paramMap.get('proyectoId');
        this.router.navigate([`/aprender/${proyectoId}/leccion/${nextPage.id}`], { queryParams: this.route.snapshot.queryParams });
      }
    }

    // onToggleComplete(): void {
    //   if (!this.isBrowser) return;
    //   const newCompleted = !this.state.isCompleted();
    //   this.state.isCompleted.set(newCompleted);
    //   if (newCompleted) this.state.scrollProgress.set(100);
      
    //   this.state.updateLessonStatus(newCompleted ? 'completed' : 'in_progress');
    //   this.guardarProgreso(this.state.lesson()?.id ?? 0, this.state.scrollProgress());
    // }

    //
    // async onToggleComplete(): Promise<void> {
    //   if (!this.isBrowser) return;
      
    //   const newCompleted = !this.state.isCompleted();
    //   const pageId = this.state.lesson()?.id ?? 0;
    //   const currentScrollProgress = this.state.scrollProgress();
      
    //   console.log('🔄 Toggle completada:', { 
    //     newCompleted, 
    //     currentScrollProgress, 
    //     pageId 
    //   });
      
    //   // Actualizar estado local
    //   this.state.isCompleted.set(newCompleted);
      
    //   if (newCompleted) {
    //     // ✅ Marcar como COMPLETED
    //     this.state.scrollProgress.set(100);
    //     this.state.updateLessonStatus('completed');
        
    //     // Guardar en backend como COMPLETED
    //     const tiempoActualizado = await this.progressService.saveProgressWithStatus(pageId, 100, 'COMPLETED');
    //     console.log('✅ Guardado como COMPLETED', tiempoActualizado);
        
    //   } else {
    //     // ✅ Desmarcar - Guardar como STARTED con el porcentaje actual
    //     this.state.updateLessonStatus('in_progress');
        
    //     // Guardar en backend como STARTED
    //     const tiempoActualizado = await this.progressService.saveProgressWithStatus(pageId, currentScrollProgress, 'STARTED');
    //     console.log('🔄 Guardado como STARTED con porcentaje:', currentScrollProgress, tiempoActualizado);
    //   }
      
    //   // Actualizar UI con el nuevo tiempo
    //   const progressData = await this.progressService.loadProgress(pageId);
    //   this.state.lesson.update(lesson => {
    //     if (lesson && lesson.progress) {
    //       return {
    //         ...lesson,
    //         progress: {
    //           ...lesson.progress,
    //           timeSpent: progressData.timeSpent,
    //           status: newCompleted ? 'completed' : 'in_progress'
    //         }
    //       };
    //     }
    //     return lesson;
    //   });
    // }

    //
    async onToggleComplete(): Promise<void> {
      if (!this.isBrowser) return;
      
      const newCompleted = !this.state.isCompleted();
      const pageId = this.state.lesson()?.id ?? 0;
      const currentScrollProgress = this.state.scrollProgress();
      
      console.log('🔄 Toggle manual completada:', { 
        newCompleted, 
        currentScrollProgress, 
        pageId 
      });
      
      // Actualizar estado local
      this.state.isCompleted.set(newCompleted);
      
      if (newCompleted) {
        // Marcar como COMPLETED manualmente
        this.state.scrollProgress.set(100);
        this.state.updateLessonStatus('completed');
        
        // Guardar en backend como COMPLETED
        await this.progressService.saveProgressWithStatus(pageId, 100, 'COMPLETED');
        console.log('✅ Guardado como COMPLETED (manual)');
        
        // Actualizar UI
        this.state.lesson.update(lesson => {
          if (lesson && lesson.progress) {
            return {
              ...lesson,
              progress: {
                ...lesson.progress,
                status: 'completed',
                timeSpent: lesson.progress.timeSpent
              }
            };
          }
          return lesson;
        });
        
      } else {
        // Desmarcar - Guardar como STARTED
        this.state.updateLessonStatus('in_progress');
        
        // Guardar en backend como STARTED con el porcentaje actual
        await this.progressService.saveProgressWithStatus(pageId, currentScrollProgress, 'STARTED');
        console.log('🔄 Guardado como STARTED (manual)');
        
        // Actualizar UI
        this.state.lesson.update(lesson => {
          if (lesson && lesson.progress) {
            return {
              ...lesson,
              progress: {
                ...lesson.progress,
                status: 'in_progress',
                timeSpent: lesson.progress.timeSpent
              }
            };
          }
          return lesson;
        });
      }
    }



    // ✅ NUEVO MÉTODO: Iniciar tracking de tiempo continuo
    private iniciarTrackingTiempo(): void {
      this.timeTrackingInterval = setInterval(() => {
        const pageId = this.state.lesson()?.id;
        if (pageId) {
          this.guardarProgreso(pageId, this.state.scrollProgress());
          console.log('⏱️ Guardando tiempo automático');
        }
      }, 30000); // Cada 60 segundos
    }

    //**********************************************************************************************************


    // lesson-viewer.component.ts
    setMotivation(value: number): void {
      if (!this.isBrowser) return;
      
      console.log('🎯 Motivación seleccionada:', value);
      
      // Actualizar en el estado local
      this.state.lesson.update(lesson => {
        if (lesson) {
          return {
            ...lesson,
            progress: {
              status: lesson.progress?.status || 'not_started',
              timeSpent: lesson.progress?.timeSpent || 0,
              lastAccess: new Date(),
              motivation: value
            }
          };
        }
        return lesson;
      });
      
      // Guardar en el backend
      const pageId = this.state.lesson()?.id;
      if (pageId) {
        // IMPORTANTE: Necesitamos guardar la motivación en el backend
        this.saveMotivationToBackend(pageId, value);
        
        // También guardar el progreso normal
        const currentPercentage = this.state.scrollProgress();
        this.progressService.saveProgress(pageId, currentPercentage);
      }
    }

    // Método adicional para guardar motivación específicamente
    private async saveMotivationToBackend(pageId: number, motivationValue: number): Promise<void> {
      // Convertir número a mensaje
      const motivationMessage = this.getMotivationMessage(motivationValue);
      
      // Obtener el progressId actual
      const progress = await this.progressService.loadProgress(pageId);
      
      if (progress.progressId) {
        try {
          // ✅ CORREGIDO: 
          // 1. updateMotivation recibe string, no objeto
          // 2. No usar firstValueFrom porque ya es Promise
          await this.progressService.updateMotivation(progress.progressId, motivationMessage);
          console.log('✅ Motivación guardada:', motivationMessage);
        } catch (error) {
          console.error('Error guardando motivación:', error);
        }
      }
    }

    // Helper para convertir número a mensaje
    private getMotivationMessage(value: number): string {
      const messages: Record<number, string> = {
        1: 'Muy difícil',
        2: 'Difícil',
        3: 'Adecuado',
        4: 'Fácil',
        5: 'Muy fácil'
      };
      return messages[value] || 'Adecuado';
    }




    //**********************************************************************************************************
    
      
      
      


    // ==================== MÉTODOS PARA PREGUNTAS ====================

    async onAskQuestion(data: { content: string; useAI: boolean }): Promise<void> {
      if (!this.isBrowser) return;
      
      const pageId = this.state.lesson()?.id;
      if (!pageId) return;
      
      const userId = this.state.currentUserId();
      if (!userId) return;
      
      // ✅ 1. VERIFICAR DUPLICADOS (como en el código antiguo)
      const existingQuestions = this.state.lesson()?.questions || [];
      const duplicateCheck = await this.duplicateService.checkForDuplicate(data.content, existingQuestions);
      
      if (duplicateCheck.isDuplicate && duplicateCheck.similarQuestion) {
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
          data: {
            title: '⚠️ Pregunta similar ya existe',
            message: `Ya existe una pregunta similar:\n\n"${duplicateCheck.similarQuestion.content}"\n\n¿Te gustaría ver las respuestas existentes o publicar de todos modos?`,
            icon: 'info',
            confirmText: 'Ver respuestas existentes',
            cancelText: 'Publicar de todos modos',
            color: 'primary',
            type: 'info'
          } as ConfirmDialogData
        });
        
        const viewExisting = await firstValueFrom(dialogRef.afterClosed());
        
        if (viewExisting === true) {
          this.highlightQuestion(duplicateCheck.similarQuestion.id);
          this.state.showQuestionForm.set(false);
          return;
        }
        // Si elige "Publicar de todos modos", continúa
      }
      
      // ✅ 2. VALIDACIÓN DE IA (relevancia)
      this.state.isValidating.set(true);
      
      try {
        const lessonData = this.state.lesson();
        if (!lessonData) return;
        
        const validation = await this.aiService.validateQuestion(data.content, lessonData);
        
        if (!validation.isValid) {
          console.log('❌ Pregunta no válida:', validation.reason);
          this.state.isValidating.set(false);
          this.state.isAIThinking.set(false);
          
          const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            width: '500px',
            data: {
              title: 'Pregunta no relacionada',
              message: `${validation.reason}\n\nRelevancia: ${validation.score}%\n\n¿Te gustaría editar tu pregunta?`,
              icon: 'warning',
              confirmText: '✏️ Editar pregunta',
              cancelText: '❌ Cancelar',
              color: 'primary',
              type: 'warn'
            } as ConfirmDialogData
          });
          
          const result = await firstValueFrom(dialogRef.afterClosed());
          
          if (result === true) {
            // ✅ Editar pregunta: mantener formulario abierto y enfocar
            this.state.showQuestionForm.set(true);
            this.state.isProcessingQuestion.set(false);
            // Enfocar el textarea
            setTimeout(() => {
              const textarea = document.querySelector('.new-question-form textarea') as HTMLTextAreaElement;
              if (textarea) {
                textarea.focus();
                textarea.select();
              }
            }, 200);
          } else {
            // ❌ Cancelar: limpiar y cerrar
            this.state.newQuestion.set('');
            this.state.showQuestionForm.set(false);
            this.state.isProcessingQuestion.set(false);
          }
          return;
        }
        
        // ✅ 3. GUARDAR LA PREGUNTA
        const newQuestion = await firstValueFrom(
          this.commentService.save({
            content: data.content,
            pageId: pageId,
            userId: userId,
            parentId: null,
            resolved: false
          })
        );
        
        const question = {
          id: newQuestion.id,
          content: newQuestion.content,
          author: this.authService.getUserName() || 'Usuario',
          authorId: userId,
          createdAt: new Date(),
          resolved: false,
          replies: []
        };
        
        this.state.addQuestion(question);
        this.state.showQuestionForm.set(false);
        
        this.dialog.open(ConfirmDialogComponent, {
          width: '350px',
          data: {
            title: '✅ Pregunta publicada',
            message: 'Tu pregunta ha sido publicada exitosamente.',
            icon: 'check_circle',
            confirmText: 'Aceptar',
            color: 'primary',
            type: 'success'
          } as ConfirmDialogData
        });
        
      } catch (error) {
        console.error('Error al hacer pregunta:', error);
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: '❌ Error',
            message: 'No se pudo publicar tu pregunta. Por favor, intenta nuevamente.',
            icon: 'error',
            confirmText: 'Aceptar',
            color: 'warn',
            type: 'error'
          } as ConfirmDialogData
        });
      } finally {
        this.state.isValidating.set(false);
      }
    }

    //
    private highlightQuestion(questionId: number): void {
      const questionElement = document.querySelector(`[data-question-id="${questionId}"]`);
      if (questionElement) {
        questionElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        questionElement.classList.add('highlight-pulse');
        setTimeout(() => {
          questionElement.classList.remove('highlight-pulse');
        }, 2000);
      }
    }


    // ==================== MÉTODO PARA PREGUNTAS CON IA ====================
    // async onAskQuestionWithAI(data: { content: string; useAI: boolean }): Promise<void> {
    //   // ✅ Prevenir clics múltiples
    //   if (this.state.isProcessingQuestion()) {
    //     console.log('⏳ Operación en curso, ignorando segundo clic');
    //     return;
    //   }

    //   if (!this.isBrowser) return;
      
    //   const content = data.content;
    //   if (!content) return;
      
    //   const pageId = this.state.lesson()?.id;
    //   if (!pageId) return;
      
    //   const userId = this.state.currentUserId();
    //   if (!userId) return;
      
    //   this.state.isProcessingQuestion.set(true);
    //   console.log('🔵 isProcessingQuestion ACTIVADO');
      
    //   try {
    //     // ✅ 1. VERIFICAR DUPLICADOS
    //     console.log('🔍 1. Verificando duplicados...');
    //     const existingQuestions = this.state.lesson()?.questions || [];
    //     const duplicateCheck = await this.duplicateService.checkForDuplicate(content, existingQuestions);
    //     console.log('🔍 Resultado duplicados:', duplicateCheck);
        
    //     if (duplicateCheck.isDuplicate && duplicateCheck.similarQuestion) {
    //       console.log('⚠️ Duplicado detectado, mostrando diálogo');
    //       const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    //         width: '500px',
    //         data: {
    //           title: '⚠️ Pregunta similar ya existe',
    //           message: `Ya existe una pregunta similar.\n\n¿Te gustaría ver las respuestas existentes?`,
    //           icon: 'info',
    //           confirmText: 'Ver respuestas existentes',
    //           cancelText: 'Cancelar',
    //           color: 'primary',
    //           type: 'info'
    //         } as ConfirmDialogData
    //       });
          
    //       const viewExisting = await firstValueFrom(dialogRef.afterClosed());
    //       if (viewExisting === true) {
    //         this.highlightQuestion(duplicateCheck.similarQuestion.id);
    //       }
    //       this.state.newQuestion.set('');
    //       this.state.showQuestionForm.set(false);
    //       this.state.isProcessingQuestion.set(false);
    //       return;
    //     }
        
    //     // ✅ 2. VALIDACIÓN DE IA
    //     console.log('🔍 2. Iniciando validación de IA...');
    //     this.state.isValidating.set(true);
    //     this.state.isAIThinking.set(true);
    //     this.state.aiSuggestion.set(null);
    //     this.state.showAISuggestion.set(false);
        
    //     const lessonData = this.state.lesson();
    //     if (!lessonData) {
    //       this.state.isProcessingQuestion.set(false);
    //       return;
    //     }
        
    //     console.log('🔍 3. Validando pregunta con IA...');
    //     const validation = await this.aiService.validateQuestion(content, lessonData);
    //     console.log('📊 Resultado validación:', validation);
        
    //     if (!validation.isValid) {
    //       console.log('❌ Pregunta no válida:', validation.reason);
    //       this.state.isValidating.set(false);
    //       this.state.isAIThinking.set(false);
          
    //       const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    //         width: '500px',
    //         data: {
    //           title: 'Pregunta no relacionada',
    //           message: `${validation.reason}\n\nRelevancia: ${validation.score}%\n\n¿Te gustaría editar tu pregunta?`,
    //           icon: 'warning',
    //           confirmText: '✏️ Editar pregunta',
    //           cancelText: '❌ Cancelar',
    //           color: 'primary',
    //           type: 'warn'
    //         } as ConfirmDialogData
    //       });
          
    //       const result = await firstValueFrom(dialogRef.afterClosed());
          
    //       if (result === true) {
    //         // ✅ Editar pregunta: mantener formulario abierto y enfocar
    //         this.state.showQuestionForm.set(true);
    //         this.state.isProcessingQuestion.set(false);
    //         // Enfocar el textarea después de que se abra
    //         setTimeout(() => {
    //           const textarea = document.querySelector('.new-question-form textarea') as HTMLTextAreaElement;
    //           if (textarea) {
    //             textarea.focus();
    //             textarea.select();
    //           }
    //         }, 200);
    //       } else {
    //         // ❌ Cancelar: limpiar y cerrar
    //         this.state.newQuestion.set('');
    //         this.state.showQuestionForm.set(false);
    //         this.state.isProcessingQuestion.set(false);
    //       }
    //       return;
    //     }
        
    //     // ✅ 3. VERIFICAR SI IA ESTÁ DISPONIBLE
    //     console.log('🔍 4. Verificando disponibilidad de IA...');
    //     const isAIAvailable = await this.aiService.isAIAvailable();
    //     console.log('🤖 IA disponible?', isAIAvailable);
        
    //     if (isAIAvailable) {
    //       console.log('🔍 5. Generando sugerencia de IA...');
    //       const suggestion = await this.aiService.getAutoResponse(content, lessonData.title);
    //       console.log('💡 Sugerencia IA generada:', suggestion);
          
    //       // ✅ VALIDAR QUE LA RESPUESTA NO ESTÉ VACÍA
    //       if (!suggestion || suggestion.trim() === '' || suggestion === 'Respuesta vacía' || suggestion.length < 10) {
    //         console.log('⚠️ La IA generó una respuesta vacía o inválida');
    //         this.dialog.open(ConfirmDialogComponent, {
    //           width: '400px',
    //           data: {
    //             title: '⚠️ No se pudo generar respuesta',
    //             message: 'La IA no pudo generar una respuesta válida para tu pregunta. Por favor, intenta con otra pregunta.',
    //             icon: 'warning',
    //             confirmText: 'Entendido',
    //             color: 'warn',
    //             type: 'warn'
    //           } as ConfirmDialogData
    //         });
    //         this.state.isValidating.set(false);
    //         this.state.isAIThinking.set(false);
    //         this.state.showAISuggestion.set(false);
    //         this.state.newQuestion.set('');
    //         this.state.showQuestionForm.set(false);
    //         this.state.isProcessingQuestion.set(false);
    //         return;
    //       }
          
    //       this.state.aiSuggestion.set(suggestion);
    //       this.state.showAISuggestion.set(true);
          
    //       const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    //         width: '550px',
    //         data: {
    //           title: 'Respuesta sugerida por IA',
    //           message: `Nuestra IA ha generado una respuesta sugerida.\n\n¿Quieres publicar esta pregunta y su respuesta automáticamente?`,
    //           icon: 'smart_toy',
    //           confirmText: 'Sí, publicar pregunta y respuesta',
    //           cancelText: 'Cancelar',
    //           color: 'primary',
    //           type: 'info'
    //         } as ConfirmDialogData
    //       });
          
    //       const useAI = await firstValueFrom(dialogRef.afterClosed());
    //       console.log('🤖 Usuario usa IA?', useAI);
          
    //       if (useAI) {
    //         console.log('🔍 6. Publicando pregunta con respuesta IA...');
            
    //         this.state.isSaving.set(true);
    //         console.log('💾 isSaving = true (con IA)');
            
    //         // ✅ USAR EL SERVICIO publishWithAI
    //         const { newQuestion, aiAnswer } = await this.aiService.publishWithAI(
    //           content,
    //           pageId,
    //           userId,
    //           suggestion
    //         );
            
    //         this.state.isSaving.set(false);
    //         console.log('💾 isSaving = false (con IA)');
            
    //         // ✅ Construir pregunta con su respuesta (usando el servicio)
    //         const question = {
    //           id: newQuestion.id,
    //           content: newQuestion.content,
    //           author: this.authService.getUserName() || 'Usuario',
    //           authorId: userId,
    //           createdAt: new Date(),
    //           resolved: true,  // El servicio marca como resuelta
    //           replies: [{
    //             id: aiAnswer.id,
    //             content: aiAnswer.content,  // Ya incluye "🤖 **Respuesta IA:**"
    //             author: 'Asistente IA',
    //             authorId: userId,
    //             createdAt: new Date(),
    //             parentId: newQuestion.id
    //           }]
    //         };
            
    //         this.state.addQuestion(question);
            
    //         this.state.isAIThinking.set(false);
    //         this.state.isValidating.set(false);
    //         this.state.showAISuggestion.set(false);
    //         this.state.newQuestion.set('');
    //         this.state.showQuestionForm.set(false);
    //         this.state.isProcessingQuestion.set(false);
            
    //         this.dialog.open(ConfirmDialogComponent, {
    //           width: '350px',
    //           data: {
    //             title: '✅ Publicado',
    //             message: 'Tu pregunta y su respuesta han sido publicadas exitosamente.',
    //             icon: 'check_circle',
    //             confirmText: 'Aceptar',
    //             color: 'primary',
    //             type: 'success'
    //           } as ConfirmDialogData
    //         });
    //         return;
    //       }
    //     }
        
    //     // ✅ 4. SI EL USUARIO NO USA IA, NO GUARDAR NADA
    //     this.state.showQuestionForm.set(false);
    //     this.state.newQuestion.set('');
    //     this.state.isValidating.set(false);
    //     this.state.isAIThinking.set(false);
    //     this.state.isProcessingQuestion.set(false);
        
    //     this.dialog.open(ConfirmDialogComponent, {
    //       width: '400px',
    //       data: {
    //         title: 'Pregunta no publicada',
    //         message: 'Para publicar una pregunta, debe tener una respuesta asociada. Puedes usar la sugerencia de IA o responder manualmente.',
    //         icon: 'info',
    //         confirmText: 'Entendido',
    //         color: 'primary',
    //         type: 'info'
    //       } as ConfirmDialogData
    //     });
        
    //   } catch (error) {
    //     console.error('❌ Error al procesar pregunta:', error);
    //     this.state.isValidating.set(false);
    //     this.state.isAIThinking.set(false);
    //     this.state.isSaving.set(false);
        
    //     this.dialog.open(ConfirmDialogComponent, {
    //       width: '400px',
    //       data: {
    //         title: '❌ Error',
    //         message: 'No se pudo publicar tu pregunta. Por favor, intenta nuevamente.',
    //         icon: 'error',
    //         confirmText: 'Aceptar',
    //         color: 'warn',
    //         type: 'error'
    //       } as ConfirmDialogData
    //     });
    //   } finally {
    //     this.state.isProcessingQuestion.set(false);
    //   }
    // }






  async onAskQuestionWithAI(data: { content: string; useAI: boolean }): Promise<void> {
    // ✅ Prevenir clics múltiples
    if (this.state.isProcessingQuestion()) {
      console.log('⏳ Operación en curso, ignorando segundo clic');
      return;
    }

    if (!this.isBrowser) return;
    
    const content = data.content;
    if (!content) return;
    
    const pageId = this.state.lesson()?.id;
    if (!pageId) return;
    
    const userId = this.state.currentUserId();
    if (!userId) return;
    
    this.state.isProcessingQuestion.set(true);
    console.log('🔵 isProcessingQuestion ACTIVADO');
    
    try {
      // ✅ 1. VERIFICAR DUPLICADOS
      console.log('🔍 1. Verificando duplicados...');
      const existingQuestions = this.state.lesson()?.questions || [];
      const duplicateCheck = await this.duplicateService.checkForDuplicate(content, existingQuestions);
      console.log('🔍 Resultado duplicados:', duplicateCheck);
      
      if (duplicateCheck.isDuplicate && duplicateCheck.similarQuestion) {
        console.log('⚠️ Duplicado detectado, mostrando diálogo');
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
          data: {
            title: '⚠️ Pregunta similar ya existe',
            message: `Ya existe una pregunta similar.\n\n¿Te gustaría ver las respuestas existentes?`,
            icon: 'info',
            confirmText: 'Ver respuestas existentes',
            cancelText: 'Cancelar',
            color: 'primary',
            type: 'info'
          } as ConfirmDialogData
        });
        
        const viewExisting = await firstValueFrom(dialogRef.afterClosed());
        if (viewExisting === true) {
          this.highlightQuestion(duplicateCheck.similarQuestion.id);
        }
        this.state.newQuestion.set('');
        this.state.showQuestionForm.set(false);
        this.state.isProcessingQuestion.set(false);
        return;
      }
      
      // ✅ 2. VALIDACIÓN DE IA (relevancia, no obligatoriedad)
      console.log('🔍 2. Iniciando validación de IA...');
      this.state.isValidating.set(true);
      this.state.isAIThinking.set(true);
      this.state.aiSuggestion.set(null);
      this.state.showAISuggestion.set(false);
      
      const lessonData = this.state.lesson();
      if (!lessonData) {
        this.state.isProcessingQuestion.set(false);
        return;
      }
      
      console.log('🔍 3. Validando pregunta con IA...');
      const validation = await this.aiService.validateQuestion(content, lessonData);
      console.log('📊 Resultado validación:', validation);
      
      if (!validation.isValid) {
        console.log('❌ Pregunta no válida:', validation.reason);
        this.state.isValidating.set(false);
        this.state.isAIThinking.set(false);
        
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
          data: {
            title: 'Pregunta no relacionada',
            message: `${validation.reason}\n\nRelevancia: ${validation.score}%\n\n¿Te gustaría editar tu pregunta?`,
            icon: 'warning',
            confirmText: '✏️ Editar pregunta',
            cancelText: '❌ Cancelar',
            color: 'primary',
            type: 'warn'
          } as ConfirmDialogData
        });
        
        const result = await firstValueFrom(dialogRef.afterClosed());
        
        if (result === true) {
          this.state.showQuestionForm.set(true);
          this.state.isProcessingQuestion.set(false);
          setTimeout(() => {
            const textarea = document.querySelector('.new-question-form textarea') as HTMLTextAreaElement;
            if (textarea) {
              textarea.focus();
              textarea.select();
            }
          }, 200);
        } else {
          this.state.newQuestion.set('');
          this.state.showQuestionForm.set(false);
          this.state.isProcessingQuestion.set(false);
        }
        return;
      }
      
      // ✅ 3. GUARDAR PREGUNTA SIEMPRE (como pendiente primero)
      console.log('📝 4. Guardando pregunta como pendiente...');
      
      // Crear la pregunta (sin respuesta)
      const newQuestion = await firstValueFrom(
        this.commentService.save({
          content: content,
          pageId: pageId,
          userId: userId,
          parentId: null,
          resolved: false  // ← Pendiente por defecto
        })
      );
      
      console.log('✅ Pregunta guardada con ID:', newQuestion.id);
      
      let respuestaIA = null;
      let tieneRespuestaIA = false;
      
      // ✅ 4. INTENTAR OBTENER RESPUESTA DE IA (si el usuario lo desea)
      if (data.useAI) {
        console.log('🤖 5. Verificando disponibilidad de IA...');
        const isAIAvailable = await this.aiService.isAIAvailable();
        console.log('🤖 IA disponible?', isAIAvailable);
        
        if (isAIAvailable) {
          console.log('🔍 6. Generando sugerencia de IA...');
          try {
            const suggestion = await this.aiService.getAutoResponse(content, lessonData.title);
            console.log('💡 Sugerencia IA generada:', suggestion);
            
            if (suggestion && suggestion.trim() !== '' && suggestion !== 'Respuesta vacía' && suggestion.length >= 10) {
              // Guardar respuesta de IA automáticamente
              respuestaIA = await firstValueFrom(
                this.commentService.save({
                  content: suggestion,
                  pageId: pageId,
                  userId: userId,
                  parentId: newQuestion.id,
                  resolved: false
                })
              );
              tieneRespuestaIA = true;
              console.log('✅ Respuesta IA guardada automáticamente');
            } else {
              console.log('⚠️ La IA generó una respuesta vacía o inválida');
            }
          } catch (aiError) {
            console.warn('⚠️ Error generando respuesta IA:', aiError);
            // Continuamos sin respuesta IA
          }
        }
      }
      
      // ✅ 5. Construir pregunta para la UI
      const question: LessonQuestion = {
        id: newQuestion.id,
        content: newQuestion.content,
        author: this.authService.getUserName() || 'Usuario',
        authorId: userId,
        createdAt: new Date(),
        resolved: tieneRespuestaIA,  // Si tiene respuesta IA, queda resuelta
        replies: respuestaIA ? [{
          id: respuestaIA.id,
          content: respuestaIA.content,
          author: 'Asistente IA',
          authorId: userId,
          createdAt: new Date(),
          parentId: newQuestion.id
        }] : []
      };
      
      this.state.addQuestion(question);
      this.state.showQuestionForm.set(false);
      this.state.newQuestion.set('');
      this.state.isValidating.set(false);
      this.state.isAIThinking.set(false);
      this.state.isProcessingQuestion.set(false);
      
      // ✅ 6. Mostrar mensaje según el caso
      if (tieneRespuestaIA) {
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: '✅ Pregunta publicada con respuesta IA',
            message: 'Tu pregunta ha sido publicada y la IA ha generado una respuesta automática.',
            icon: 'smart_toy',
            confirmText: 'Aceptar',
            color: 'primary',
            type: 'success'
          } as ConfirmDialogData
        });
      } else {
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: '📝 Pregunta publicada (pendiente)',
            message: 'Tu pregunta ha sido publicada. Un administrador responderá pronto.',
            icon: 'info',
            confirmText: 'Aceptar',
            color: 'primary',
            type: 'info'
          } as ConfirmDialogData
        });
      }
      
    } catch (error) {
      console.error('❌ Error al procesar pregunta:', error);
      this.state.isValidating.set(false);
      this.state.isAIThinking.set(false);
      this.state.isSaving.set(false);
      
      this.dialog.open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title: '❌ Error',
          message: 'No se pudo publicar tu pregunta. Por favor, intenta nuevamente.',
          icon: 'error',
          confirmText: 'Aceptar',
          color: 'warn',
          type: 'error'
        } as ConfirmDialogData
      });
    } finally {
      this.state.isProcessingQuestion.set(false);
    }
  }











    // ==================== MÉTODO PARA RESPONDER PREGUNTAS ====================
    async onAnswerQuestion(data: { questionId: number; content: string }): Promise<void> {
      if (!this.isBrowser) return;
      
      const pageId = this.state.lesson()?.id;
      if (!pageId) return;
      
      const userId = this.state.currentUserId();
      if (!userId) return;
      
      try {
        const newReply = await firstValueFrom(
          this.commentService.save({
            content: data.content,
            pageId: pageId,
            userId: userId,  // ← Usar userId, no authorId
            parentId: data.questionId,
            resolved: false
          })
        );
        
        console.log('✅ Respuesta guardada:', newReply);
        
        this.state.lesson.update(lesson => {
          if (!lesson) return lesson;
          const updatedQuestions = lesson.questions?.map(q => {
            if (q.id === data.questionId) {
              // Crear una nueva respuesta
              const newAnswer = {
                id: newReply.id,
                content: newReply.content,
                author: this.authService.getUserName() || 'Usuario',
                authorId: userId,
                createdAt: new Date(),
                parentId: data.questionId
              };
              
              // Devolver la pregunta con la nueva respuesta añadida
              return {
                ...q,
                replies: [...(q.replies || []), newAnswer]
              };
            }
            return q;
          });
          return { ...lesson, questions: updatedQuestions };
        });
        
        // Limpiar el formulario
        this.state.newReply.set('');
        this.state.isAnswering.set(null);
        
      } catch (error) {
        console.error('Error al responder:', error);
      }
    }


    //
    async onResolveQuestion(questionId: number): Promise<void> {
      if (!this.isBrowser) return;
      
      try {
        await firstValueFrom(this.commentService.resolve(questionId));
        this.state.lesson.update(lesson => {
          if (!lesson) return lesson;
          const updatedQuestions = lesson.questions?.map(q => {
            if (q.id === questionId) {
              return { ...q, resolved: true };
            }
            return q;
          });
          return { ...lesson, questions: updatedQuestions };
        });
      } catch (error) {
        console.error('Error al resolver pregunta:', error);
      }
    }

    //******************************************************************************************

    async onDeleteQuestion(questionId: number): Promise<void> {
      if (!this.isBrowser) return;
      
      // Obtener la pregunta
      const question = this.state.lesson()?.questions?.find(q => q.id === questionId);
      if (!question) return;
      
      // 1. VERIFICAR PERMISOS
      const puedeEliminar = this.puedeEliminarPregunta(question);
      if (!puedeEliminar) {
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: '❌ No puedes eliminar esta pregunta',
            message: 'Solo el autor o un administrador pueden eliminar preguntas.',
            icon: 'error',
            confirmText: 'Aceptar',
            color: 'warn',
            type: 'error'
          }
        });
        return;
      }
      
      // 2. VERIFICAR SI ESTÁ RESUELTA
      if (question.resolved) {
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: '❌ No se puede eliminar',
            message: 'Esta pregunta ya ha sido resuelta. No se puede eliminar para mantener el historial.',
            icon: 'info',
            confirmText: 'Entendido',
            color: 'primary',
            type: 'info'
          }
        });
        return;
      }
      
      // 3. CONFIRMAR ELIMINACIÓN
      const tieneRespuestas = question.replies && question.replies.length > 0;
      let mensaje = '';
      
      if (tieneRespuestas) {
        mensaje = `⚠️ Esta pregunta tiene ${question.replies.length} respuesta(s).\n\nSi la eliminas, las respuestas también se eliminarán permanentemente. ¿Estás seguro?`;
      } else {
        mensaje = '¿Seguro que quieres eliminar esta pregunta permanentemente?';
      }
      
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        width: '450px',
        data: {
          title: '⚠️ Confirmar eliminación',
          message: mensaje,
          icon: 'warning',
          confirmText: 'Sí, eliminar permanentemente',
          cancelText: 'Cancelar',
          color: 'warn',
          type: 'warning'
        } as ConfirmDialogData
      });
      
      const confirm = await firstValueFrom(dialogRef.afterClosed());
      if (!confirm) return;
      
      // 4. BORRAR FÍSICAMENTE (incluye respuestas por CASCADE en backend)
      try {
        await firstValueFrom(this.commentService.deleteById(questionId));
        
        // 5. ACTUALIZAR UI
        this.state.lesson.update(lesson => ({
          ...lesson!,
          questions: lesson?.questions?.filter(q => q.id !== questionId) || []
        }));
        
        this.dialog.open(ConfirmDialogComponent, {
          width: '350px',
          data: {
            title: '✅ Pregunta eliminada',
            message: tieneRespuestas 
              ? 'La pregunta y sus respuestas han sido eliminadas permanentemente.'
              : 'La pregunta ha sido eliminada permanentemente.',
            icon: 'check_circle',
            confirmText: 'Aceptar',
            color: 'primary',
            type: 'success'
          }
        });
        
      } catch (error) {
        console.error('Error al eliminar pregunta:', error);
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: '❌ Error',
            message: 'No se pudo eliminar la pregunta. Intenta nuevamente.',
            icon: 'error',
            confirmText: 'Aceptar',
            color: 'warn',
            type: 'error'
          }
        });
      }
    }

    // ✅ MÉTODO: Verificar permisos para eliminar
    private puedeEliminarPregunta(question: LessonQuestion): boolean {
      const userId = this.state.currentUserId();
      const userRole = this.state.currentUserRole();
      
      // Si ya está eliminada, no se puede volver a eliminar
      if (question.active === false) return false;
      
      // El autor puede eliminar su pregunta (solo si no está resuelta)
      const isAuthor = question.authorId === userId;
      
      // Admin/Teacher pueden eliminar cualquier pregunta
      const isAdminOrTeacher = userRole === 'SUPER_ADMIN' || 
                              userRole === 'ADMIN' || 
                              userRole === 'TEACHER';
      
      return (isAuthor && !question.resolved) || isAdminOrTeacher;
    }

    //******************************************************************************************

    //
    async onDeleteAnswer(data: { answerId: number; questionId: number }): Promise<void> {
      if (!this.isBrowser) return;
      
      try {
        await firstValueFrom(this.commentService.deleteById(data.answerId));
        this.state.lesson.update(lesson => ({
          ...lesson!,
          questions: lesson?.questions?.map(q => {
            if (q.id === data.questionId) {
              return { ...q, replies: q.replies.filter(r => r.id !== data.answerId) };
            }
            return q;
          }) || []
        }));
      } catch (error) {
        console.error('Error al eliminar respuesta:', error);
      }
    }

    async acceptAISuggestion(): Promise<void> {
      const content = this.state.newQuestion();
      if (!content) return;
      
      const pageId = this.state.lesson()?.id;
      if (!pageId) return;
      
      const userId = this.state.currentUserId();
      if (!userId) return;
      
      const aiResponse = this.state.aiSuggestion();
      if (!aiResponse) return;
      
      this.state.isAIThinking.set(true);
      this.state.showAISuggestion.set(false);
      
      try {
        await this.aiService.publishWithAI(content, pageId, userId, aiResponse);
        this.state.newQuestion.set('');
        this.state.showQuestionForm.set(false);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        this.state.isAIThinking.set(false);
        this.state.aiSuggestion.set(null);
      }
    }

    rejectAISuggestion(): void {
      this.state.showAISuggestion.set(false);
      this.state.aiSuggestion.set(null);
      this.state.isAIThinking.set(false);
      this.state.showQuestionForm.set(true);
    }

    editRejectedQuestion(): void {
      this.state.showQuestionForm.set(true);
    }

    // ==================== MÉTODOS PARA CONTRIBUCIONES CON IA ====================
    async onAddContributionWithAI(data: { type: string; content: string }): Promise<void> {
      // Prevenir clics múltiples
      if (this.state.isProcessingQuestion()) {
        console.log('⏳ Operación en curso, ignorando segundo clic');
        return;
      }

      if (!this.isBrowser) return;
      
      const content = data.content;
      if (!content) return;
      
      const pageId = this.state.lesson()?.id;
      if (!pageId) return;
      
      const userId = this.state.currentUserId();
      if (!userId) return;
      
      this.state.isProcessingQuestion.set(true);
      
      try {
        // 1. VERIFICAR DUPLICADOS
        const existingContributions = this.state.lesson()?.contributions || [];
        const duplicateCheck = await this.duplicateService.checkForDuplicateContribution(
          content,
          existingContributions,
          0.85
        );
        
        if (duplicateCheck.isDuplicate && duplicateCheck.similarContribution) {
          const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            width: '500px',
            data: {
              title: '⚠️ Contribución similar ya existe',
              message: `Ya existe una contribución similar:\n\n"${duplicateCheck.similarContribution.content}"\n\n¿Te gustaría ver la contribución existente?`,
              icon: 'info',
              confirmText: 'Ver contribución existente',
              cancelText: 'Cancelar',
              color: 'primary',
              type: 'info'
            } as ConfirmDialogData
          });
          
          const viewExisting = await firstValueFrom(dialogRef.afterClosed());
          if (viewExisting === true) {
            this.highlightContribution(duplicateCheck.similarContribution.id);
          } else {
            // Usuario canceló: limpiar contenido y enfocar
            if (this.contributionsComponent) {
              this.contributionsComponent.clearTextarea();
            }
          }
          this.state.isProcessingQuestion.set(false);
          return;
        }
        
        // 2. VALIDAR RELEVANCIA
        this.state.isValidating.set(true);
        const lessonData = this.state.lesson();
        if (!lessonData) throw new Error('No lesson data');
        
        const validation = await this.aiService.validateContribution(content, lessonData);
        
        if (!validation.isValid) {
          this.state.isValidating.set(false);
          const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            width: '500px',
            data: {
              title: 'Contribución no relacionada',
              message: `${validation.reason}\n\nRelevancia: ${validation.score}%\n\n¿Te gustaría editar tu contribución?`,
              icon: 'warning',
              confirmText: '✏️ Editar',
              cancelText: '❌ Cancelar',
              color: 'primary',
              type: 'warn'
            } as ConfirmDialogData
          });
          
          const result = await firstValueFrom(dialogRef.afterClosed());
          
          if (result === true) {
            // ✅ Editar: conservar el texto, enfocar y seleccionar
            this.state.showContributionForm.set(true);
            setTimeout(() => {
              if (this.contributionsComponent) {
                this.contributionsComponent.selectAllText();
              }
            }, 200);
          } else {
            // ❌ Cancelar: borrar contenido y enfocar sin seleccionar
            if (this.contributionsComponent) {
              this.contributionsComponent.clearTextarea();
            }
            this.state.showContributionForm.set(true);
          }
          this.state.isProcessingQuestion.set(false);
          return;
        }
        
        // 3. GENERAR SUGERENCIA DE MEJORA (con manejo de error 429 y "Respuesta vacía")
        this.state.isAIThinking.set(true);
        let suggestion = '';
        let iaError = false;
        
        try {
          suggestion = await this.aiService.getContributionSuggestion(content, lessonData.title, data.type);
          console.log('💡 Sugerencia IA recibida:', suggestion);
          
          // Validar si la sugerencia es "Respuesta vacía" o inválida
          if (!suggestion || suggestion.trim() === '' || suggestion === 'Respuesta vacía' || suggestion.length < 5) {
            console.log('⚠️ Sugerencia IA vacía o inválida, guardando contribución original');
            iaError = true;
          }
        } catch (error) {
          console.error('❌ Error generando sugerencia de IA:', error);
          iaError = true;
          
          // Mostrar mensaje de error al usuario
          await this.dialog.open(ConfirmDialogComponent, {
            width: '400px',
            data: {
              title: '⚠️ IA no disponible',
              message: 'El servicio de IA está saturado en este momento. Tu contribución se guardará sin sugerencia de mejora.',
              icon: 'warning',
              confirmText: 'Entendido',
              cancelText: '',
              color: 'warn',
              type: 'warn'
            } as ConfirmDialogData
          }).afterClosed().toPromise();
        }
        
        this.state.isAIThinking.set(false);
        
        // ✅ Si hubo error o sugerencia inválida, guardar la original y salir
        if (iaError) {
          await this.saveContribution(data.type, content, pageId, userId);
          this.state.isValidating.set(false);
          this.state.isProcessingQuestion.set(false);
          return;
        }
        
        // ✅ MOSTRAR DIÁLOGO DE CONFIRMACIÓN ANTES DE GUARDAR
        this.state.aiSuggestion.set(suggestion);
        this.state.showAISuggestion.set(true);
        this.state.isValidating.set(false);
        
        const confirmDialog = this.dialog.open(ConfirmDialogComponent, {
          width: '550px',
          data: {
            title: 'Mejora sugerida por IA',
            message: `La IA ha mejorado tu contribución.\n\n¿Quieres usar la versión mejorada?`,
            icon: 'smart_toy',
            confirmText: '✅ Sí, usar versión IA',
            cancelText: '✏️ No, usar mi versión',
            color: 'primary',
            type: 'info'
          } as ConfirmDialogData
        });
        
        const useAI = await firstValueFrom(confirmDialog.afterClosed());
        
        if (useAI) {
          await this.saveContribution(data.type, suggestion, pageId, userId);
        } else {
          await this.saveContribution(data.type, content, pageId, userId);
        }
        
        // ✅ Limpiar estados auxiliares
        this.state.showAISuggestion.set(false);
        this.state.aiSuggestion.set(null);
        this.state.isProcessingQuestion.set(false);
        
      } catch (error) {
        console.error('❌ Error al procesar contribución:', error);
        this.state.isValidating.set(false);
        this.state.isAIThinking.set(false);
        this.state.isProcessingQuestion.set(false);
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: 'Error',
            message: 'No se pudo procesar tu contribución. Intenta nuevamente.',
            icon: 'error',
            confirmText: 'Aceptar',
            color: 'warn',
            type: 'error'
          } as ConfirmDialogData
        });
      }
    }

    // MÉTODO PARA DESTACAR CONTRIBUCIÓN SIMILAR EN LA INTERFAZ
    private highlightContribution(contributionId: number): void {
    const contributionElement = document.querySelector(`[data-contribution-id="${contributionId}"]`);
      if (contributionElement) {
        contributionElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        contributionElement.classList.add('highlight-pulse');
        setTimeout(() => {
          contributionElement.classList.remove('highlight-pulse');
        }, 2000);
      }
    }

    //
    private async saveContribution(type: string, content: string, pageId: number, userId: number): Promise<void> {
      this.state.isSaving.set(true);
      try {
        const newContribution = await firstValueFrom(
          this.contributionService.save({
            content: content,
            pageId: pageId,
            userId: userId,
            activo: true,
            type: type
          })
        );
        
        const contribution: LessonContribution = {
          id: newContribution.id,
          type: type as 'suggestion' | 'correction' | 'edit',
          content: newContribution.content,
          author: newContribution.authorName || this.authService.getUserName() || 'Usuario',
          authorId: userId,
          status: 'pending',
          createdAt: new Date(newContribution.createdAt)
        };
        
        this.state.addContribution(contribution);
        
        // ✅ Mostrar diálogo y esperar a que se cierre
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '350px',
          data: {
            title: '¡Contribución enviada!',
            message: 'Tu contribución ha sido enviada correctamente.',
            icon: 'check_circle',
            confirmText: 'Aceptar',
            color: 'primary',
            type: 'success'
          } as ConfirmDialogData
        });
        
        // ✅ Esperar a que el usuario cierre el diálogo
        await firstValueFrom(dialogRef.afterClosed());
        
        // ✅ Ahora limpiar y enfocar
        if (this.contributionsComponent) {
          this.contributionsComponent.clearAndFocusAfterSave();
        }
        
      } catch (error) {
        console.error('Error guardando contribución:', error);
        throw error;
      } finally {
        this.state.isSaving.set(false);
      }
    }

    //
    onTabChange(event: any): void {
      this.state.isContentTabSelected.set(event.tab.textLabel === 'Contenido');
      if (event.tab.textLabel === 'Contribuciones' && this.contributionsComponent) {
        setTimeout(() => this.contributionsComponent.focusTextarea(), 150);
      }
    }

    //
    async onAddContribution(data: { type: string; content: string }): Promise<void> {
      if (!this.isBrowser) return;
      
      const pageId = this.state.lesson()?.id;
      if (!pageId) return;
      
      const userId = this.state.currentUserId();
      if (!userId) return;
      
      this.state.isContributionAIThinking.set(true);
      
      try {
        const newContribution = await firstValueFrom(
          this.contributionService.save({
            content: data.content,
            pageId: pageId,
            userId: userId,
            activo: true
          })
        );
        
        const contribution: LessonContribution = {
          id: newContribution.id,
          type: data.type as 'suggestion' | 'correction' | 'edit',
          content: newContribution.content,
          author: newContribution.authorName || this.authService.getUserName() || 'Usuario',
          authorId: userId,
          status: 'pending',
          createdAt: new Date(newContribution.createdAt)
        };
        
        this.state.addContribution(contribution);
        
        this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: '¡Contribución enviada!',
            message: 'Tu contribución ha sido enviada correctamente.',
            icon: 'check_circle',
            confirmText: 'Aceptar',
            color: 'primary',
            type: 'success'
          } as ConfirmDialogData
        });
        
      } catch (error) {
        console.error('Error al guardar contribución:', error);
      } finally {
        this.state.isContributionAIThinking.set(false);
      }
    }

    async onDeleteContribution(id: number): Promise<void> {
      if (!this.isBrowser) return;
      
      try {
        await firstValueFrom(this.contributionService.deleteById(id));
        this.state.lesson.update(lesson => ({
          ...lesson!,
          contributions: lesson?.contributions?.filter(c => c.id !== id) || []
        }));
      } catch (error) {
        console.error('Error al eliminar contribución:', error);
      }
    }

    async onDownloadAllContributions(): Promise<void> {
      const lessonData = this.state.lesson();
      if (!lessonData) return;
      
      const contributions = lessonData.contributions || [];
      if (contributions.length === 0) {
        this.dialog.open(ConfirmDialogComponent, {
          width: '350px',
          data: {
            title: 'Sin contribuciones',
            message: 'No hay contribuciones para descargar.',
            icon: 'info',
            confirmText: 'Aceptar',
            color: 'primary',
            type: 'info'
          } as ConfirmDialogData
        });
        return;
      }
      
      try {
        await this.pdfService.downloadContributionsPDF(lessonData, contributions);
      } catch (error) {
        console.error('Error al generar PDF:', error);
      }
    }

    async onDownloadSingleContribution(contribution: LessonContribution): Promise<void> {
      const lessonData = this.state.lesson();
      if (!lessonData) return;
      
      try {
        await this.pdfService.downloadSingleContributionPDF(contribution, lessonData);
      } catch (error) {
        console.error('Error al generar PDF:', error);
      }
    }

    // ==================== MÉTODOS PARA PROGRESO ====================

    getProgressIcon(status?: 'not_started' | 'in_progress' | 'completed'): string {
      if (!status) return 'radio_button_unchecked';
      const icons: Record<string, string> = {
        'not_started': 'radio_button_unchecked',
        'in_progress': 'pending',
        'completed': 'check_circle'
      };
      return icons[status];
    }

    getProgressText(status?: 'not_started' | 'in_progress' | 'completed'): string {
      if (!status) return 'No iniciada';
      const texts: Record<string, string> = {
        'not_started': 'No iniciada',
        'in_progress': 'En progreso',
        'completed': 'Completada'
      };
      return texts[status];
    }

    formatTime(minutes: number): string {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
    }

    // ==================== CICLO DE VIDA ====================

    ngOnDestroy(): void {
      // ✅ LIMPIAR TRACKING DE TIEMPO (si existe)
      if (this.timeTrackingInterval) {
        clearInterval(this.timeTrackingInterval);
      }
      
      // ✅ LIMPIAR TIMER DE INACTIVIDAD (nuevo)
      if (this.inactivityTimer) {
        clearTimeout(this.inactivityTimer);
      }
      
      if (this.isBrowser) {
        if (this.state.lesson()?.id) this.guardarProgreso(this.state.lesson()!.id, this.state.scrollProgress());
        if (this.timeoutGuardar) clearTimeout(this.timeoutGuardar);
        if (this.guardadoInterval) clearInterval(this.guardadoInterval);
        if (this.resizeListener) window.removeEventListener('resize', this.resizeListener);
      }
      this.destroy$.next();
      this.destroy$.complete();
    }
}