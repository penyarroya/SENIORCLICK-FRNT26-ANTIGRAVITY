export interface RoleDTO {
  id?: number;
  name: string;
  permissions: string[]; // Set<String> en Java se mapea a Array en TS
}