// models/lesson-model.ts

export interface LessonResource {
  id: number;
  title: string;
  type: 'pdf' | 'video' | 'image' | 'link' | 'audio';
  url: string;
  order: number;
  description?: string;
}

export interface LessonQuestion {
  id: number;
  content: string;
  author: string;
  authorId: number;
  createdAt: Date;
  resolved: boolean;
  replies: LessonAnswer[];
   // ✅ NUEVAS PROPIEDADES PARA SOFT DELETE
  active?: boolean;           // false = eliminada/oculta
  deletedAt?: Date;           // Fecha de eliminación
  deletedBy?: number;         // ID del usuario que eliminó
  deletionReason?: string;    // Motivo: 'duplicate', 'inappropriate', 'obsolete', 'user_request'
}

export interface LessonAnswer {
  id: number;
  content: string;
  author: string;
  authorId: number;
  createdAt: Date;
  parentId: number;
}

// models/mantinace/lessons/lesson-model.ts
export interface LessonContribution {
  id: number;
  type: 'suggestion' | 'correction' | 'edit';
  content: string;
  author: string;
  authorId: number;  // ← AÑADIR esta línea
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}


export interface LessonProgress {
  status: 'not_started' | 'in_progress' | 'completed';
  timeSpent: number;
  lastAccess: Date;
  motivation: number;
}

export interface LessonData {
  id: number;
  title: string;
  content: string;
  author: string;
  audioUrl?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  resources?: LessonResource[];
  questions?: LessonQuestion[];
  contributions?: LessonContribution[];
  progress?: LessonProgress;
  headerTitle?: string | null;
  headerSubtitle?: string | null;
}

export interface CleanedHtmlResult {
  cleanedHtml: string;
  headerTitle: string | null;
  headerSubtitle: string | null;
}

export interface UserProgressBackend {
  id?: number;
  status: 'STARTED' | 'COMPLETED';  // ← Nota: diferentes valores
  timeSpentSeconds: number;          // ← en segundos, no minutos
  enrollmentId: number;
  pageId: number;
  lastAccess?: string;
  enrollmentProgress?: number;
  motivationMessage?: string;        // ← texto, no número
}


// // Tipo para los filtros de preguntas
// export type QuestionFilterType = 'all' | 'unresolved' | 'resolved';

// // Tipo para los estados de contribución
// export type ContributionStatus = 'pending' | 'approved' | 'rejected';

// // Tipo para los tipos de contribución
// export type ContributionType = 'suggestion' | 'correction' | 'edit';

// // Tipo para los tipos de recursos
// export type ResourceType = 'pdf' | 'video' | 'image' | 'link' | 'audio';

// // Tipo para los estados de progreso
// export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';




// ==================== TIPOS ====================

export type QuestionFilterType = 'all' | 'unresolved' | 'resolved';
export type ContributionStatus = 'pending' | 'approved' | 'rejected';
export type ContributionType = 'suggestion' | 'correction' | 'edit';
export type ResourceType = 'pdf' | 'video' | 'image' | 'link' | 'audio';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';

// ==================== HELPERS DE CONVERSIÓN ====================

export function convertToLessonProgress(backend: UserProgressBackend): LessonProgress {
  let status: 'not_started' | 'in_progress' | 'completed' = 'not_started';
  
  if (backend.status === 'COMPLETED') {
    status = 'completed';
  } else if (backend.status === 'STARTED') {
    status = backend.timeSpentSeconds > 0 ? 'in_progress' : 'not_started';
  }
  
  const timeSpent = Math.ceil(backend.timeSpentSeconds / 60);
  
  let motivation = 3;
  if (backend.motivationMessage) {
    const motivationMap: Record<string, number> = {
      'Muy difícil': 1,
      'Difícil': 2,
      'Adecuado': 3,
      'Fácil': 4,
      'Muy fácil': 5
    };
    motivation = motivationMap[backend.motivationMessage] || 3;
  }
  
  return {
    status,
    timeSpent,
    lastAccess: backend.lastAccess ? new Date(backend.lastAccess) : new Date(),
    motivation
  };
}

export function convertToUserProgressUpdate(
  progress: LessonProgress,
  enrollmentId: number,
  pageId: number
): Partial<UserProgressBackend> {
  let status: 'STARTED' | 'COMPLETED' = 'STARTED';
  if (progress.status === 'completed') {
    status = 'COMPLETED';
  }
  
  const timeSpentSeconds = progress.timeSpent * 60;
  
  const messageMap: Record<number, string> = {
    1: 'Muy difícil',
    2: 'Difícil',
    3: 'Adecuado',
    4: 'Fácil',
    5: 'Muy fácil'
  };
  const motivationMessage = messageMap[progress.motivation] || 'Adecuado';
  
  return {
    status,
    timeSpentSeconds,
    enrollmentId,
    pageId,
    lastAccess: progress.lastAccess.toISOString(),
    motivationMessage
  };
}

export function convertToUserProgressBackend(
  progress: LessonProgress,
  enrollmentId: number,
  pageId: number,
  enrollmentProgress?: number
): UserProgressBackend {
  const update = convertToUserProgressUpdate(progress, enrollmentId, pageId);
  return {
    ...update,
    enrollmentProgress: enrollmentProgress ?? 0
  } as UserProgressBackend;
}

export function calculateLessonProgress(
  scrollPercentage: number,
  isCompleted: boolean,
  currentTimeSpent: number
): LessonProgress {
  let status: 'not_started' | 'in_progress' | 'completed' = 'not_started';
  
  if (isCompleted) {
    status = 'completed';
  } else if (scrollPercentage > 0 || currentTimeSpent > 0) {
    status = 'in_progress';
  }
  
  return {
    status,
    timeSpent: currentTimeSpent,
    lastAccess: new Date(),
    motivation: 3
  };
}