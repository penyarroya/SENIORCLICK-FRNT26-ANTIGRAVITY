// Define el modelo basado en tu entidad Java
export interface Project {
  id?: number;
  title: string;
  description: string;
  level: number;
  activo: boolean;
  institutionId?: number;
  createdById?: number;
  createdAt?: string;
  updatedAt?: string;
}

// Define la estructura de respuesta de Spring Data JPA (Paginación)
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}