import { Component, OnInit, signal, inject, PLATFORM_ID, HostListener, computed, OnDestroy, ViewChild } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Observable, Subject, filter, forkJoin, takeUntil } from 'rxjs';

// Material Imports
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatAccordion, MatExpansionModule } from '@angular/material/expansion';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../core/auth/services/auth.service';
import { CollectionService } from '../../../features/services/maintinance/collections/collection.service';
import { EnrollmentService } from '../../../features/services/maintinance/enrollments/enrollment.service';
import { PageService } from '../../../features/services/maintinance/pages/page.service';
import { ProjectService } from '../../../features/services/maintinance/projects/project.service';
import { SubtopicService } from '../../../features/services/maintinance/subtopics/subtopic.service';
import { TopicService } from '../../../features/services/maintinance/topics/topic.service';
import { UserProgressService } from '../../../features/services/maintinance/userProgress/user-progress-maintenance.service';


@Component({
  selector: 'app-academic-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatMenuModule,
    MatToolbarModule,
    MatSidenavModule,
    MatProgressBarModule,
    MatExpansionModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './academic-dashboard.component.html',
  styleUrl: './academic-dashboard.component.scss'
})
export class AcademicDashboardComponent implements OnInit, OnDestroy {
  
  private destroy$ = new Subject<void>();
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  // Servicios
  private projectService = inject(ProjectService);
  private collectionService = inject(CollectionService);
  private topicService = inject(TopicService);
  private subtopicService = inject(SubtopicService);
  private enrollmentService = inject(EnrollmentService);
  private progressService = inject(UserProgressService);
  private authService = inject(AuthService);
  private pageService = inject(PageService);

  // --- ESTADO PRINCIPAL (Signals) ---
  isInitialLoad = signal(true);
  project = signal<any>(null);
  collections = signal<any[]>([]);
  temas = signal<any[]>([]);
  subtemas = signal<any[]>([]);
  progresoGeneral = signal(0);
  currentPage = signal<any>(null);
  userRole = signal<string>('LEARNER');
  projectTitle = computed(() => this.project()?.title || 'Sin título');

  // --- ESTADOS DE INTERFAZ ---
  sidebarAbierta = signal(true);
  subtemaActivo = signal<number | null>(null);
  recursosPagina = signal<any[]>([]);
  coleccionActiva = signal<any>(null);
  
  // Tema seleccionado para filtrar
  temaSeleccionado = signal<any>(null);
  temasExpandidos = signal<{ [key: number]: boolean }>({});
  
  // Signals para páginas del subtema (usadas en el acordeón del sidebar)
  paginasDelSubtema = signal<any[]>([]);
  paginaActiva = signal<any>(null);
  subtemaActual = signal<any>(null);
  
  private todosLosTemas: any[] = [];      
  private todosLosSubtemas: any[] = [];   

  private cancelarCargaPaginas$ = new Subject<void>();
  
  private seleccionReal = false;
  private timeoutRestauracion: any;
  
  // Controlar acordeon
  @ViewChild(MatAccordion) accordion!: MatAccordion;

  
  temasFiltrados = computed(() => {
    const temasActuales = this.temas();
    const temaSel = this.temaSeleccionado();
    
    if (!temaSel || temasActuales.length === 0) {
      return temasActuales;
    }
    return temasActuales.filter(t => t.id === temaSel.id);
  });

  @HostListener('window:resize', ['$event'])
  onResize(event?: any) {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    if (isPlatformBrowser(this.platformId)) {
      const isMobile = window.innerWidth <= 768;
      this.sidebarAbierta.set(!isMobile);
    }
  }

  //
  ngOnInit(): void {
    // Usar paramMap.subscribe() en lugar de snapshot para manejar SSR correctamente
    this.route.paramMap.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      const proyectoIdStr = params.get('proyectoId');
      console.log('🔍 proyectoId desde paramMap:', proyectoIdStr);
      
      if (isPlatformBrowser(this.platformId)) {
        this.checkScreenSize();
        
        if (proyectoIdStr && proyectoIdStr !== 'null' && !isNaN(+proyectoIdStr)) {
          const proyectoId = +proyectoIdStr;
          this.cargarEstructuraAcademica(proyectoId);
        } else if (proyectoIdStr === null) {
          // No hay proyectoId en la ruta, redirigir
          console.error('❌ No hay proyectoId en la ruta');
          this.router.navigate(['/explorar']);
        } else {
          console.error('❌ proyectoId inválido:', proyectoIdStr);
          this.router.navigate(['/explorar']);
        }
      }
    });

    // Escuchar cambios de ruta para cerrar el acordeón al salir de una lección
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      if (!this.router.url.includes('/leccion/')) {
        if (this.accordion) {
          this.accordion.closeAll();
        }
        this.paginaActiva.set(null);
      }
    });
  }



  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.cancelarCargaPaginas$.next();
    this.cancelarCargaPaginas$.complete();
    if (this.timeoutRestauracion) clearTimeout(this.timeoutRestauracion);
  }

  // ============================================
  // MÉTODOS PARA GUARDAR ESTADO EN LA URL
  // ============================================
  
  private actualizarURL(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    const params: any = {};
    
    if (this.coleccionActiva()?.id) params.col = this.coleccionActiva().id;
    if (this.temaSeleccionado()?.id) params.tema = this.temaSeleccionado().id;
    if (this.subtemaActivo()) params.sub = this.subtemaActivo();
    if (this.paginaActiva()?.id) params.page = this.paginaActiva().id;
    
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      replaceUrl: true,
      queryParamsHandling: 'merge'
    });
  }
  
  private leerURL(): { col?: number; tema?: number; sub?: number; page?: number } {
    const params = this.route.snapshot.queryParams;
    return {
      col: params['col'] ? +params['col'] : undefined,
      tema: params['tema'] ? +params['tema'] : undefined,
      sub: params['sub'] ? +params['sub'] : undefined,
      page: params['page'] ? +params['page'] : undefined
    };
  }
  
  private cargarEstructuraAcademica(proyectoId: number): void {
    this.isInitialLoad.set(true);
    const userId = this.authService.getUserId();
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    this.projectService.findById(proyectoId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (proyecto) => {
          this.project.set(proyecto);
          if (isPlatformBrowser(this.platformId)) {
            document.title = `${proyecto.title} - AprendeYa`;
          }
          
          this.collectionService.findByProjectId(proyectoId, 0, 100)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (response: any) => {
                const colecciones = response.content || [];
                this.collections.set(colecciones);
                if (colecciones.length > 0 && !this.coleccionActiva()) {
                  this.coleccionActiva.set(colecciones[0]);
                }
                if (colecciones.length === 0) {
                  this.isInitialLoad.set(false);
                  return;
                }
                
                const topicRequests = colecciones.map((coleccion: any) => 
                  this.topicService.findByCollectionId(coleccion.id, 0, 100)
                );
                forkJoin(topicRequests)
                  .pipe(takeUntil(this.destroy$))
                  .subscribe({
                    next: (topicResponses: any) => {
                      const todosLosTemas = topicResponses.flatMap((r: any) => r.content || []);
                      this.todosLosTemas = todosLosTemas;   
                      this.temas.set(todosLosTemas);

                      this.cargarTemaGuardado();
                      if (todosLosTemas.length === 0) {
                        this.isInitialLoad.set(false);
                        return;
                      }
                      
                      const subtopicRequests = todosLosTemas.map((tema: any) => 
                        this.subtopicService.findByTopicId(tema.id, 0, 100)
                      );
                      forkJoin(subtopicRequests)
                        .pipe(takeUntil(this.destroy$))
                        .subscribe({
                          next: (subtopicResponses: any) => {
                            const todosLosSubtemas = subtopicResponses.flatMap((r: any) => r.content || []);
                            this.todosLosSubtemas = todosLosSubtemas;
                            this.subtemas.set(todosLosSubtemas);
                            
                            this.enrollmentService.search({ userId, projectId: proyectoId }, 0, 10)
                              .pipe(takeUntil(this.destroy$))
                              .subscribe({
                                next: (enrollmentResponse: any) => {
                                  const enrollment = enrollmentResponse.content?.[0];
                                  if (enrollment) {
                                    this.progressService.findByEnrollmentId(enrollment.id, 0, 100)
                                      .pipe(takeUntil(this.destroy$))
                                      .subscribe({
                                        next: (progressResponse: any) => {
                                          const progresos = progressResponse.content || [];
                                          const promedio = progresos.length > 0 
                                            ? progresos.reduce((acc: number, p: any) => acc + (p.progressPercentage || 0), 0) / progresos.length
                                            : 0;
                                          this.progresoGeneral.set(Math.round(promedio));
                                          this.isInitialLoad.set(false);
                                          this.restaurarDesdeURL();
                                        },
                                        error: () => {
                                          this.progresoGeneral.set(0);
                                          this.isInitialLoad.set(false);
                                        }
                                      });
                                  } else {
                                    this.progresoGeneral.set(0);
                                    this.isInitialLoad.set(false);
                                  }
                                },
                                error: () => {
                                  this.progresoGeneral.set(0);
                                  this.isInitialLoad.set(false);
                                }
                              });
                          },
                          error: () => {
                            this.isInitialLoad.set(false);
                          }
                        });
                    },
                    error: () => {
                      this.isInitialLoad.set(false);
                    }
                  });
              },
              error: () => {
                this.isInitialLoad.set(false);
              }
            });
        },
        error: (error) => {
          console.error('Error cargando proyecto:', error);
          this.isInitialLoad.set(false);
          this.router.navigate(['/explorar']);
        }
      });
  }

  private cargarTemaGuardado(): void {
    this.temaSeleccionado.set(null);
    this.seleccionReal = false;
  }

  seleccionarTemaTemporal(tema: any) {
    if (!this.seleccionReal) {
      this.temaSeleccionado.set(tema);
    }
  }

  seleccionarTemaPermanente(tema: any) {
    this.seleccionReal = true;
    this.temaSeleccionado.set(tema);
    if (tema) {
      this.temasExpandidos.update(expandidos => ({ ...expandidos, [tema.id]: true }));
    }
    this.actualizarURL();
  }

  resetearSeleccion() {
    this.seleccionReal = false;
    this.temaSeleccionado.set(null);
    this.subtemaActivo.set(null);
    this.paginasDelSubtema.set([]);
    this.paginaActiva.set(null);
    this.subtemaActual.set(null);

    const proyectoId = this.route.snapshot.paramMap.get('proyectoId');
    if (proyectoId && isPlatformBrowser(this.platformId)) {
      this.router.navigate([`/aprender/${proyectoId}`], {
        queryParams: {},
        replaceUrl: true
      });
    }
  }
  
  onMouseLeaveMenu() {
    this.timeoutRestauracion = setTimeout(() => {
      if (!this.seleccionReal) {
        this.temaSeleccionado.set(null);
      }
    }, 150);
  }

  cancelarRestauracion() {
    if (this.timeoutRestauracion) {
      clearTimeout(this.timeoutRestauracion);
    }
  }

  volverASubtemas() {
    this.subtemaActivo.set(null);
    this.subtemaActual.set(null);
    this.paginasDelSubtema.set([]);
    this.paginaActiva.set(null);
    this.navegarAListaDePaginas();
    this.actualizarURL();
  }
  
  //
  private navegarAListaDePaginas(): void {
    // Cierra todos los paneles del acordeón
    if (this.accordion) {
      this.accordion.closeAll();
    }
    
    // Limpia la página activa para que el estado interno también se resetee
    this.paginaActiva.set(null);
    
    const proyectoId = this.route.snapshot.paramMap.get('proyectoId');
    if (proyectoId) {
      this.router.navigate([`/aprender/${proyectoId}`], {
        queryParamsHandling: 'preserve',
        replaceUrl: true
      });
    }
  }

  getSubtemas(temaId: number) {
    return this.subtemas().filter(s => s.topicId === temaId);
  }
  
  seleccionarSubtema(id: number, drawer?: any): void {
    this.cancelarCargaPaginas$.next();
    this.paginasDelSubtema.set([]);
    this.paginaActiva.set(null);
    this.navegarAListaDePaginas();
    this.subtemaActivo.set(id);
    const subtema = this.subtemas().find(s => s.id === id);
    this.subtemaActual.set(subtema);
    this.cargarPaginasDeSubtema(id);

    if (subtema) {
      const tema = this.temas().find(t => t.id === subtema.topicId);
      if (tema) {
        const coleccion = this.collections().find(c => c.id === tema.collectionId);
        if (coleccion) {
          this.coleccionActiva.set(coleccion);
        }
        if (!this.seleccionReal) {
          this.seleccionarTemaPermanente(tema);
        }
      }
    }

    if (isPlatformBrowser(this.platformId) && window.innerWidth <= 768) {
      this.sidebarAbierta.set(false);
      if (drawer) drawer.close();
    }
    this.actualizarURL();
  }

  cargarPaginasDeSubtema(subtemaId: number): Observable<any> {
    this.cancelarCargaPaginas$.next();
    const obs = this.pageService.findBySubtopicId(subtemaId, 0, 100).pipe(
      takeUntil(this.destroy$),
      takeUntil(this.cancelarCargaPaginas$)
    );
    obs.subscribe({
      next: (response) => {
        const pages = response.content || [];
        this.paginasDelSubtema.set(pages);
      },
      error: (error) => {
        console.error('Error cargando páginas:', error);
        this.paginasDelSubtema.set([]);
      }
    });
    return obs;
  }

   //
   seleccionarPagina(paginaId: number) {
      const pagina = this.paginasDelSubtema().find(p => p.id === paginaId);
      if (pagina) {
          this.paginaActiva.set(pagina);
          this.registrarProgresoPagina(paginaId);
          this.actualizarURL();
          
          // 🔥 Obtener proyectoId desde el proyecto actual (señal)
          const proyectoId = this.project()?.id;
          
          if (proyectoId) {
              console.log('✅ Navegando a lección con proyectoId:', proyectoId);
              this.router.navigate([`/aprender/${proyectoId}/leccion/${paginaId}`], {
                  queryParamsHandling: 'preserve'
              });
          } else {
              console.error('❌ No se encontró proyectoId. Proyecto actual:', this.project());
          }
      }
  }

  cerrarPagina() {
    this.paginaActiva.set(null);
    this.navegarAListaDePaginas();
    this.actualizarURL();
  }

  registrarProgresoPagina(paginaId: number): void {
    console.log('📖 Página vista:', paginaId);
  }

  seleccionarSubtemaDesdeMenu(subtemaId: number, drawer?: any) {
    this.seleccionarSubtema(subtemaId, drawer);
  }

  seleccionarColeccionManual(coleccion: any): void {
    if (this.coleccionActiva()?.id === coleccion.id) return;

    this.coleccionActiva.set(coleccion);
    const temasFiltrados = this.todosLosTemas.filter(t => t.collectionId === coleccion.id);
    this.temas.set(temasFiltrados);
    const idsTemas = new Set(temasFiltrados.map(t => t.id));
    const subtemasFiltrados = this.todosLosSubtemas.filter(s => idsTemas.has(s.topicId));
    this.subtemas.set(subtemasFiltrados);
    this.subtemaActivo.set(null);
    this.paginasDelSubtema.set([]);
    this.paginaActiva.set(null);
    this.subtemaActual.set(null);
    this.resetearSeleccion();
    this.navegarAListaDePaginas();
    this.actualizarURL();
  }

  private restaurarDesdeURL(): void {
    const params = this.leerURL();

    if (params.col) {
      const coleccion = this.collections().find(c => c.id === params.col);
      if (coleccion) {
        this.coleccionActiva.set(coleccion);
        const temasFiltrados = this.todosLosTemas.filter(t => t.collectionId === coleccion.id);
        this.temas.set(temasFiltrados);
        const idsTemas = new Set(temasFiltrados.map(t => t.id));
        const subtemasFiltrados = this.todosLosSubtemas.filter(s => idsTemas.has(s.topicId));
        this.subtemas.set(subtemasFiltrados);
      }
    }

    if (params.tema) {
      const tema = this.temas().find(t => t.id === params.tema);
      if (tema) {
        this.seleccionReal = true;
        this.temaSeleccionado.set(tema);
        this.temasExpandidos.update(exp => ({ ...exp, [tema.id]: true }));
      }
    }

    if (params.sub) {
      const subtema = this.subtemas().find(s => s.id === params.sub);
      if (subtema) {
        this.subtemaActivo.set(params.sub);
        this.subtemaActual.set(subtema);
        this.cargarPaginasDeSubtema(params.sub);
      }
    }
  }

  volver(): void {
    this.router.navigate(['/init-page']);
  }

  abrirRecurso(recurso: any) {
    if (recurso.url) window.open(recurso.url, '_blank');
  }

  getIconoRecursoMaterial(tipo: string): string {
    const iconos: Record<string, string> = {
      'pdf': 'picture_as_pdf',
      'video': 'play_circle',
      'enlace': 'link',
      'zip': 'folder_zip'
    };
    return iconos[tipo.toLowerCase()] || 'insert_drive_file';
  }
}