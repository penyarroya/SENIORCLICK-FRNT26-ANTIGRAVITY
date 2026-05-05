import { Routes } from '@angular/router';

// --- COMPONENTES DE AUTENTICACIÓN ---
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password.component';

import { publicGuard } from './core/guards/public.guard';
import { authGuard } from './core/auth/guards/auth.guard';
import { ExplorarProyectosComponent } from './pages/generics/explorar-proyectos/explorar-proyectos.component';
import { MisInscripcionesComponent } from './pages/generics/mis-inscripciones/mis-inscripciones.component';
import { MisRecursosComponent } from './pages/generics/mis-recursos/mis-recursos.component';
import { CollectionsMaintenanceComponent } from './pages/maintenance/collections/collections-maintenance/collections-maintenance.component';
import { CommentsMaintenanceComponent } from './pages/maintenance/comments/comments-maintenance/comments-maintenance.component';
import { ContributionsMaintenanceComponent } from './pages/maintenance/contributions/contribution-maintenance/contribution-maintenance.component';
import { EnrollmentsMaintenanceComponent } from './pages/maintenance/enrollments/enrollments-maintenance/enrollments-maintenance.component';
import { InstitutionsMaintenanceComponent } from './pages/maintenance/institutions/institutions-maintenance/institutions-maintenance.component';
import { MaintenanceWelcomeComponent } from './pages/maintenance/maintenance-welcome/maintenance-welcome.component';
import { PagesMaintenanceComponent } from './pages/maintenance/pages/pages-maintenance/pages-maintenance.component';
import { PermissionMaintenanceComponent } from './pages/maintenance/permissions/permission-maintenance/permission-maintenance.component';
import { ProjectsMaintenanceComponent } from './pages/maintenance/projects/projects-maintenance/projects-maintenance.component';
import { ResourcesMaintenanceComponent } from './pages/maintenance/resources/resources-maintenance/resources-maintenance.component';
import { RoleMaintenanceComponent } from './pages/maintenance/roles/role-maintenance/role-maintenance.component';
import { SubtopicsMaintenanceComponent } from './pages/maintenance/subtopics/subtopics-maintenance/subtopics-maintenance.component';
import { TopicsMaintenanceComponent } from './pages/maintenance/topics/topics-maintenance/topics-maintenance.component';
import { PreferencesMaintenanceComponent } from './pages/maintenance/userpreferences/preferences-maintenance/preferences-maintenance.component';
import { ProfilesMaintenanceComponent } from './pages/maintenance/userprofile/profiles-maintenance/profiles-maintenance.component';
import { UserProgressMaintenanceComponent } from './pages/maintenance/userProgress/user-progress-maintenance/user-progress-maintenance.component';
import { UsersMaintenanceComponent } from './pages/maintenance/users/users-maintenance/users-maintenance.component';
import { InitPageComponent } from './pages/public/init-page/init-page.component';
import { AboutComponent } from './pages/staticas/about/about.component';
import { HelpComponent } from './pages/staticas/auth/help/help.component';
import { PrivacyComponent } from './pages/staticas/auth/privacy/privacy.component';
import { TermsComponent } from './pages/staticas/auth/terms/terms.component';
import { MaintenanceComponent } from './pages/staticas/maintenance/maintenance.component';
import { NotFoundComponent } from './pages/staticas/not-found/not-found.component';
import { PageViewerComponent } from './pages/viewers/page-viewer/page-viewer.component';
import { ResourcesViewerComponent } from './pages/viewers/resources-viewer/resources-viewer.component';
import { EntityAdminComponent } from './pages/public/entity-admin/entity-admin.component';
import { AcademicDashboardComponent } from './pages/viewers/academic-dashboard/academic-dashboard.component';
import { LessonViewerComponent } from './pages/viewers/lesson-viewer/lesson-viewer.component';
import { WelcomePage } from './pages/public/welcome/welcome';
import { WelcomeMessageComponent } from './pages/staticas/welcome-message/welcome-message.component';

export const routes: Routes = [
    // --- RUTAS PÚBLICAS PRINCIPALES ---
    { path: '', redirectTo: 'welcome', pathMatch: 'full' },
    { path: 'welcome', component: WelcomePage, canActivate: [publicGuard] },

    // --- RUTAS DE AUTENTICACIÓN (SOLO INVITADOS) ---
    { path: 'login', component: LoginComponent, canActivate: [publicGuard] },
    { path: 'register', component: RegisterComponent, canActivate: [publicGuard] },
    { path: 'forgot-password', component: ForgotPasswordComponent, canActivate: [publicGuard] },

    // --- RUTA MANTENIMIENTO (BACKEND CAÍDO) ---
    { path: 'server-down', component: MaintenanceComponent, title: 'Servidor no disponible - SeniorClick' },

    // --- RUTAS LEGALES Y AYUDA ---
    { path: 'privacy', component: PrivacyComponent },
    { path: 'terms', component: TermsComponent },
    { path: 'help', component: HelpComponent },
    { path: 'about', component: AboutComponent },

    // --- RUTAS PRIVADAS (SOLO USUARIOS AUTENTICADOS) ---
    { path: 'home', component: InitPageComponent, canActivate: [authGuard] },
    { path: 'init-page', component: InitPageComponent, canActivate: [authGuard] },

    // --- MI APRENDIZAJE ---
    { path: 'explorar', component: ExplorarProyectosComponent, canActivate: [authGuard] },
    { path: 'mis-inscripciones', component: MisInscripcionesComponent, canActivate: [authGuard] },
    { path: 'mis-resources', component: MisRecursosComponent, canActivate: [authGuard] },
    //{ path: 'recursos/ver/:id', component: ResourceViewerProfessionalComponent, canActivate: [authGuard] },

    // --- COMUNIDAD ---
    { path: 'inicio/mis-aportaciones', component: NotFoundComponent, canActivate: [authGuard] },
    { path: 'consultas', component: NotFoundComponent, canActivate: [authGuard] },

    // --- GESTIÓN ACADÉMICA ---
    { path: 'inicio/proyectos', component: NotFoundComponent, canActivate: [authGuard] },
    { path: 'proyectos/temas', component: NotFoundComponent, canActivate: [authGuard] },
    { path: 'proyectos/materiales', component: NotFoundComponent, canActivate: [authGuard] },

    // --- SENIORCLICK ---
    { path: 'ayuda/faq', component: NotFoundComponent },
    { path: 'institucion/contacto', component: NotFoundComponent },

    // --- CONFIGURACIÓN ---
    { path: 'inicio/perfil', component: NotFoundComponent, canActivate: [authGuard] },

    // --- CONSOLA DE ADMINISTRACIÓN ---
    { 
      path: 'admin/dashboard', 
      component: EntityAdminComponent, 
      canActivate: [authGuard],
      children: [
        { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        { path: 'dashboard', component: MaintenanceWelcomeComponent, title: 'Panel de Control - SeniorClick' },
        { path: 'users', component: UsersMaintenanceComponent, title: 'Mantenimiento de Usuarios' },
        { path: 'institutions', component: InstitutionsMaintenanceComponent, title: 'Mantenimiento de Instituciones' },
        { path: 'projects', component: ProjectsMaintenanceComponent, title: 'Mantenimiento de Proyectos' },
        { path: 'enrollments', component: EnrollmentsMaintenanceComponent, title: 'Mantenimiento de Inscripciones' },
        { path: 'collections', component: CollectionsMaintenanceComponent, title: 'Mantenimiento de Colecciones' },
        { path: 'topics', component: TopicsMaintenanceComponent, title: 'Mantenimiento de Temas' },
        { path: 'subtopics', component: SubtopicsMaintenanceComponent, title: 'Mantenimiento de Subtemas' },
        { path: 'pages', component: PagesMaintenanceComponent, title: 'Mantenimiento de Páginas' },
        { path: 'pages/view/:id', component: PageViewerComponent, title: 'Visor de Contenido - SeniorClick' },
        { path: 'resources/view/:id', component: ResourcesViewerComponent, title: 'Visor de Recurso - SeniorClick' },
        { path: 'resources', component: ResourcesMaintenanceComponent, title: 'Mantenimiento de Recursos' },
        { path: 'comment', component: CommentsMaintenanceComponent, title: 'Mantenimiento de Comentarios' },
        { path: 'contribution', component: ContributionsMaintenanceComponent, title: 'Mantenimiento de Contribuciones' },
        { path: 'mi-progreso', component: UserProgressMaintenanceComponent, title: 'Mantenimiento de Progreso de Usuarios' },
        { path: 'profiles', component: ProfilesMaintenanceComponent, title: 'Administración de Perfiles' },
        { path: 'preferences', component: PreferencesMaintenanceComponent, title: 'Administración de Preferencias' },
        { path: 'roles', component: RoleMaintenanceComponent, title: 'Mantenimiento de Roles' },
        { path: 'permissions', component: PermissionMaintenanceComponent, title: 'Mantenimiento de Permisos' },
      ]
    },

    // --- RUTA MAESTRA ADMINISTRATIVA (ALIAS legacy) ---
    { 
        path: 'maintenance', 
        redirectTo: 'admin/dashboard',
        pathMatch: 'full'
    },

    // --- RUTA APRENDER (LEARNING) ---
    {
        path: 'aprender/:proyectoId',
        component: AcademicDashboardComponent,
        canActivate: [authGuard],
        children: [
            { path: '', component: WelcomeMessageComponent },
            { path: 'leccion/:paginaId', component: LessonViewerComponent },
        ]
    },

    // --- REDIRECCIONES DE COMPATIBILIDAD ---
    { path: 'entity-admin', redirectTo: 'admin/dashboard', pathMatch: 'full' },

    // --- MANEJO DE ERRORES ---
    { path: '404', component: NotFoundComponent },
    { path: '**', redirectTo: '404' }
];
