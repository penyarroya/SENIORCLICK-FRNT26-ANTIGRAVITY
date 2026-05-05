export interface UserProgressDTO {
  id?: number;
  status: 'STARTED' | 'COMPLETED';
  timeSpentSeconds: number;
  lastAccess?: string | Date;
  enrollmentId: number;
  pageId: number;
  motivationMessage?: string;
  enrollmentProgress?: number; 
}