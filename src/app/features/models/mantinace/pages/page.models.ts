export interface PageContent {
  id?: number;
  title: string;
  content: string; 
  format: 'PLAIN_TEXT' | 'MARKDOWN' | 'HTML';
  subtopicId: number; // <--- Quizás quieras usar esto en su lugar
  authorId: number;
  activo: boolean;
}

