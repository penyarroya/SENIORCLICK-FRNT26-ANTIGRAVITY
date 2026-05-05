import { ValidatorFn } from '@angular/forms';

export interface FormFieldConfig {
  key: string;
  label: string;
  type: 'number' | 'text' | 'email' | 'select' | 'password' | 'date' | 'textarea';
  multiple?: boolean;
  options?: { value: any; label: string }[]; // Solo para selects
  validators?: ValidatorFn[];
  icon?: string; 
  
  // --- NUEVAS PROPIEDADES ---
  disabled?: boolean; // Permite bloquear campos (como el autor)
  value?: any;        // Permite asignar un valor por defecto (como el nombre del usuario o el estado activo)
  readonly?: boolean;
}

export interface GenericFormData {
  title: string;
  config: FormFieldConfig[];
  item?: any; 
}