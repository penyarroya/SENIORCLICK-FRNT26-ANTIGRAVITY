// import { Component, Inject, OnInit, inject, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser, CommonModule } from '@angular/common';
// import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
// import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
// import { MaterialModules } from '../../../../../shared/materials/material.collection';
// import { GenericFormData } from '../../../../models/mantinace/generics/generic-form.model';
// import { MatSelectModule } from '@angular/material/select';

// @Component({
//   selector: 'app-generic-form',
//   standalone: true,
//   imports: [
//     CommonModule, 
//     ReactiveFormsModule, 
//     MatDialogModule,
//     MatSelectModule,
//     ...MaterialModules
//   ],
//   templateUrl: './generic-form.component.html',
//   styleUrl: './generic-form.component.scss'
// })
// export class GenericFormComponent implements OnInit {
  
//   form!: FormGroup;
  
//   // Inyecciones modernas con inject()
//   private readonly fb = inject(FormBuilder);
//   private readonly dialogRef = inject(MatDialogRef<GenericFormComponent>);
//   private readonly platformId = inject(PLATFORM_ID);

//   constructor(
//     @Inject(MAT_DIALOG_DATA) public data: GenericFormData
//   ) {}

//   ngOnInit(): void {
//     // Los diálogos normalmente solo se abren en el Browser, 
//     // pero protegemos la creación del formulario por consistencia.
//     if (isPlatformBrowser(this.platformId)) {
//       this.createForm();
//     }
//   }

//   //
//   private createForm(): void {
//     if (!this.data || !this.data.config) return;

//     const group: any = {};

//     this.data.config.forEach(field => {
//       let initialValue: any = ''; 

//       // 1. Si existe un valor en 'item', lo usamos (Edición o Pre-rellenado de Alta)
//       if (this.data.item && this.data.item[field.key] !== undefined) {
//         initialValue = this.data.item[field.key];
//       } 
//       // 2. Si no hay item pero la config trae un valor por defecto
//       else if (field.value !== undefined) {
//         initialValue = field.value;
//       }
//       // 3. Fallbacks por tipo
//       else {
//         if (field.multiple) {
//           initialValue = []; 
//         } else if (field.type === 'select' && field.key === 'activo') {
//           initialValue = true;
//         } else if (field.type === 'select') {
//           initialValue = null;
//         }
//       }

//       // 4. Creación del control
//       // Nota: Si usas disabled: true aquí, el valor no se enviará al onSave() 
//       // por eso usamos [readonly] en el HTML.
//       group[field.key] = [initialValue, field.validators || []];
//     });

//     this.form = this.fb.group(group);
//   }

//   // generic-form.component.ts
//   onSave(): void {
//     if (this.form.valid) {
//       const formValue = { ...this.form.value };
      
//       // 🔍 LOG PARA DEPURAR
//       console.log('📝 Formulario - Datos a guardar:', formValue);
      
//       // Verificar específicamente el campo URL si existe
//       if (formValue.url) {
//         console.log('🔗 URL a guardar:', formValue.url);
//         console.log('🔗 Tipo de URL:', typeof formValue.url);
//         console.log('🔗 ¿Es URL válida?', formValue.url.startsWith('http'));
//       }
      
//       this.dialogRef.close(formValue);
//     } else {
//       console.log('❌ Formulario inválido:', this.form.errors);
//       this.form.markAllAsTouched();
//     }
//   }

//   onCancel(): void {
//     this.dialogRef.close(null);
//   }
// }

import { Component, Inject, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MaterialModules } from '../../../../shared/materials/material.collection';
import { GenericFormData } from '../../../../features/models/mantinace/generics/generic-form.model';


@Component({
  selector: 'app-generic-form',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatDialogModule,
    MatSelectModule,
    ...MaterialModules
  ],
  templateUrl: './generic-form.component.html',
  styleUrl: './generic-form.component.scss'
})
export class GenericFormComponent implements OnInit {
//  
  // 1. Inicializamos el form para evitar errores de "undefined" en el template durante SSR
  form: FormGroup = new FormGroup({}); 
  
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<GenericFormComponent>);
  private readonly platformId = inject(PLATFORM_ID);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: GenericFormData
  ) {}

  ngOnInit(): void {
    // 2. Construimos el formulario siempre. 
    // Aunque el diálogo no se vea en SSR, el objeto FormGroup es seguro en Node.js.
    this.createForm();
  }

  private createForm(): void {
    if (!this.data || !this.data.config) return;

    const group: any = {};

    this.data.config.forEach(field => {
      let initialValue: any = ''; 

      if (this.data.item && this.data.item[field.key] !== undefined) {
        initialValue = this.data.item[field.key];
      } 
      else if (field.value !== undefined) {
        initialValue = field.value;
      }
      else {
        if (field.multiple) {
          initialValue = []; 
        } else if (field.type === 'select' && field.key === 'activo') {
          initialValue = true;
        } else if (field.type === 'select') {
          initialValue = null;
        }
      }

      group[field.key] = [initialValue, field.validators || []];
    });

    this.form = this.fb.group(group);
  }

  onSave(): void {
    // 3. Protección de ejecución: El guardado solo tiene sentido en el navegador
    if (isPlatformBrowser(this.platformId)) {
      if (this.form.valid) {
        this.dialogRef.close({ ...this.form.value });
      } else {
        this.form.markAllAsTouched();
      }
    }
  }

  onCancel(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.dialogRef.close(null);
    }
  }
}