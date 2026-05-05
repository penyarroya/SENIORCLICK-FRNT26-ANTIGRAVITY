import { Component, input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { LessonResource } from '../../../../../features/models/mantinace/lessons/lesson-model';
import { ResourceDialogComponent } from '../../../../../shared/components/dialogs/resource-dialog/resource-dialog.component';

@Component({
  selector: 'app-lesson-resources',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './lesson-resources.component.html',
  styleUrls: ['./lesson-resources.component.scss']
})
export class LessonResourcesComponent implements OnInit {
  resources = input.required<LessonResource[]>();
  
  constructor(private dialog: MatDialog) {}
  
  ngOnInit(): void {
    // 🔍 Log para ver qué llega al componente
    console.log('📚 LessonResourcesComponent - recursos:', this.resources());
    console.log('📚 Cantidad de recursos:', this.resources().length);
    
    // 🔍 Log detallado de cada recurso
    this.resources().forEach((r, i) => {
      console.log(`📚 Recurso ${i}:`, {
        id: r.id,
        title: r.title,
        type: r.type,
        url: r.url
      });
    });
  }
  
  // getResourceIcon(type: string): string {
  //   const icons: Record<string, string> = {
  //     'pdf': 'picture_as_pdf',
  //     'video': 'smart_display',
  //     'image': 'image',
  //     'link': 'link',
  //     'audio': 'audiotrack'
  //   };
  //   return icons[type] || 'attach_file';
  // }


  getResourceIcon(type: string): string {
    
    // Normalizar el tipo a minúsculas
    const lowerType = type.toLowerCase();
    
    const icons: Record<string, string> = {
      'pdf': 'picture_as_pdf',
      'video': 'play_circle',      // ← Cambiado de 'smart_display' a 'play_circle'
      'image': 'image',
      'link': 'link',
      'audio': 'audiotrack'
    };
    return icons[lowerType] || 'attach_file';
  }
  
  getResourceTypeName(type: string): string {
    const names: Record<string, string> = {
      'pdf': 'PDF', 'video': 'Video', 'image': 'Imagen',
      'link': 'Enlace', 'audio': 'Audio'
    };
    return names[type] || 'Recurso';
  }
  
  openResource(resource: LessonResource): void {


     console.log('🔍 Abriendo recurso local:', {
      title: resource.title,
      type: resource.type,
      url: resource.url,
      fullUrl: window.location.origin + '/' + resource.url
    });

    if (!resource.url) return;
    
    this.dialog.open(ResourceDialogComponent, {
      width: '100vw',
      height: '100vh',
      maxWidth: '100vw',
      maxHeight: '100vh',
      panelClass: ['resource-dialog-panel', 'fullscreen-dialog'],
      data: {
        id: resource.id,
        title: resource.title,
        type: resource.type,
        url: resource.url,
        description: resource.description
      }
    });
  }
}