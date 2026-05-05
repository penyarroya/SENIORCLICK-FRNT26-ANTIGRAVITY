export interface UserDTO {
  id: number;
  username: string;
  email: string;
  activo: boolean;
  emailVerified: boolean;
  roles: string[];
  permissions: string[];
  firstName: string;
  lastName: string;
  phone: string;
  avatarUrl: string;
  theme: string;
  lastPage: string;
  fechaAlta: string;
  fechaActualizacion: string;
}

// Interfaz para la respuesta paginada de Spring Boot
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}