// app-resource.models.ts
export interface AppResource {
  id: number;
  title: string;
  description?: string;
  content?: string;
  type?: string;
  pageId?: number;        // 👈 AÑADE ESTA PROPIEDAD
  order?: number;         // 👈 AÑADE ESTA PROPIEDAD
  activo?: boolean;
  url?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}