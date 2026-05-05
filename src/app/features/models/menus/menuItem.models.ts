
export interface MenuItem {
  label?: string;
  icon?: string;
  route?: string;
  action?: string;
  roles?: string[];
  type?: 'separator' | 'item';
  divider?: boolean;
  items?: MenuItem[]; // <--- CLAVE PARA LA RECURSIVIDAD
}