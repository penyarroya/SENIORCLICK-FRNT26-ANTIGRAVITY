export interface Enrollment {
  id?: number;
  userId: number;
  userName?: string;
  projectId: number;
  projectName?: string;
  roleInCourse: 'LEARNER' | 'MENTOR' | 'COLLABORATOR';
  progressPercentage: number;
  activo: boolean;
}