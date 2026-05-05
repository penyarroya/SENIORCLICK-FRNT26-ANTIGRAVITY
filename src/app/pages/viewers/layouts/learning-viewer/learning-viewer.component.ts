// // learning-viewer.component.ts
// import { Component, signal, Inject, PLATFORM_ID, OnInit, inject } from '@angular/core';
// import { isPlatformBrowser, isPlatformServer } from '@angular/common';
// import { MatIconModule } from "@angular/material/icon";
// import { MatMenuModule } from "@angular/material/menu";
// import { Location } from '@angular/common';
// import { MatToolbar } from "@angular/material/toolbar";
// import { MatSidenavContainer, MatSidenav, MatSidenavContent } from "@angular/material/sidenav";
// import { Router } from '@angular/router';

// @Component({
//   selector: 'app-learning-viewer',
//   standalone: true,
//   templateUrl: './learning-viewer.component.html',
//   styleUrls: ['./learning-viewer.component.scss'],
//   imports: [MatIconModule, MatMenuModule, MatToolbar, MatSidenavContainer, MatSidenav, MatSidenavContent]
// })
// export class LearningViewerComponent implements OnInit {
// //
//   private readonly router = inject(Router);  
//   sidebarAbierta = true;
//   isBrowser: boolean;
//   isServer: boolean;
  
//   // Datos estáticos (funciona en SSR porque no dependen del navegador)
//   proyectoSeleccionado = { nombre: 'Programación Web 2024' };
//   coleccionSeleccionada = { nombre: 'Módulo 1: Fundamentos' };
  
//   temas = [
//     { id: 1, nombre: 'HTML Básico' },
//     { id: 2, nombre: 'CSS Estilos' },
//     { id: 3, nombre: 'JavaScript' }
//   ];
  
//   subtemas = [
//     { id: 1, nombre: 'Introducción a HTML', topicId: 1 },
//     { id: 2, nombre: 'Etiquetas HTML', topicId: 1 },
//     { id: 3, nombre: 'Selectores CSS', topicId: 2 },
//     { id: 4, nombre: 'Variables en JS', topicId: 3 }
//   ];
  
//   subtemaActivo = signal(1);
//   progresoGeneral = 45;
  
//   paginaActiva = {
//     id: 1,
//     titulo: 'Introducción a HTML',
//     contenido: '<p>HTML es el lenguaje de marcado...</p>'
//   };
  
//   recursosPagina = [
//     { id: 1, titulo: 'Guía HTML', tipo: 'PDF', url: '#' },
//     { id: 2, titulo: 'Video tutorial', tipo: 'VIDEO', url: '#' }
//   ];

//   // learning-viewer.component.ts
//   constructor(
//     @Inject(PLATFORM_ID) private platformId: Object,
//     private location: Location  // ✅ Añade esta línea
//   ) {
//     this.isBrowser = isPlatformBrowser(this.platformId);
//     this.isServer = isPlatformServer(this.platformId);
//   }

//   ngOnInit() {
//     if (this.isBrowser) {
//       // Código que solo se ejecuta en el navegador
//       this.cargarDatosDesdeServicios();
//     }
    
//     if (this.isServer) {
//       // Código que solo se ejecuta en el servidor (opcional)
//       console.log('Renderizando en servidor');
//     }
//   }

//   getSubtemas(temaId: number) {
//     return this.subtemas.filter(s => s.topicId === temaId);
//   }

//   seleccionarSubtema(id: number) {
//     this.subtemaActivo.set(id);
//     if (this.isBrowser) {
//       // Solo cargar en navegador
//       this.cargarPaginaYRecursos(id);
//     }
//   }

//   getProgresoSubtema(id: number): number {
//     return 50; // Conectar con progress-microservice
//   }

//   getIconoRecurso(tipo: string): string {
//     const iconos: any = { PDF: '📄', VIDEO: '🎥', IMAGE: '🖼️', LINK: '🔗' };
//     return iconos[tipo] || '📎';
//   }

//   // learning-viewer.component.ts
// // Añade estos métodos junto a los otros métodos

// getIconoRecursoMaterial(tipo: string): string {
//     const iconos: Record<string, string> = { 
//       'PDF': 'picture_as_pdf', 
//       'VIDEO': 'ondemand_video', 
//       'IMAGE': 'image', 
//       'LINK': 'link' 
//     };
//     return iconos[tipo] || 'insert_drive_file';
//   }

//   getTipoIcon(tipo: string): string {
//     const iconos: Record<string, string> = { 
//       'PDF': 'open_in_new', 
//       'VIDEO': 'play_circle', 
//       'IMAGE': 'visibility', 
//       'LINK': 'launch' 
//     };
//     return iconos[tipo] || 'info';
//   }

//   abrirRecurso(recurso: any) {
//     // Esta función solo se ejecuta en navegador por el click
//     if (this.isBrowser && recurso.url && recurso.url !== '#') {
//       window.open(recurso.url, '_blank');
//     }
//   }

//   toggleSidebar() { 
//     this.sidebarAbierta = !this.sidebarAbierta; 
//   }
  
//   cerrarSidebar() { 
//     this.sidebarAbierta = false; 
//   }
  
//   paginaAnterior() {
//     if (this.isBrowser) {
//       // Lógica de navegación
//     }
//   }
  
//   paginaSiguiente() {
//     if (this.isBrowser) {
//       // Lógica de navegación
//     }
//   }
  
//   marcarCompletada() {
//     if (this.isBrowser) {
//       // Llamar a progress-microservice
//     }
//   }
  
//   // Métodos auxiliares
//   private cargarDatosDesdeServicios() {
//     // Aquí cargas datos desde tus microservicios
//     // Solo se ejecuta en navegador
//   }
  
//   private cargarPaginaYRecursos(subtemaId: number) {
//     // Aquí cargas página y recursos desde content-microservice
//     console.log('Cargando página para subtema:', subtemaId);
//   }
  
//   volver(): void {
//     // if (this.isBrowser) { this.location.back(); }
//     if (isPlatformBrowser(this.platformId)) {
//       this.router.navigate(['/init-page']);
//     }
//   }
//   // Propiedades computadas
//   hayPaginaAnterior = false;
//   hayPaginaSiguiente = true;
//   paginaCompletada = false;
// }
