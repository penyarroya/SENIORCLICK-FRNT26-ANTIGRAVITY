import { Component, ViewChild, input, output, computed, inject, PLATFORM_ID, Input } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common'; 
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ActivatedRoute, Router } from '@angular/router';
import { MaterialModules } from '../../../shared/materials/material.collection';

@Component({
  selector: 'app-generic-maintenance',
  standalone: true,
  imports: [CommonModule, ...MaterialModules],
  templateUrl: './generic-maintenance.component.html',
  styleUrl: './generic-maintenance.component.scss',
})
export class GenericMaintenanceComponent {
//  
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  // --- CONFIGURACIÓN ---
  title = input<string>('Mantenimiento');
  columnDefinitions = input<{ key: string; label: string }[]>([]);

  // --- INTERACCIÓN (Añadimos los que faltaban) ---
  onCreateEvent = output<void>();
  onEditEvent = output<any>();
  onDeleteEvent = output<any>();
  rowClick = output<any>();
  
  // 🚀 NUEVOS: Para que el padre sepa cuándo pedir más datos al Backend
  onPageChangeEvent = output<{ pageIndex: number, pageSize: number }>();
  onSearchEvent = output<any>();

  totalElements = input<number>(0);
  showViewButton = input<boolean>(true);

  // --- LÓGICA DE DATOS ---
  private _tableDataSource = new MatTableDataSource<any>([]);

  displayColumns = computed(() => {
    const keys = this.columnDefinitions().map((col) => col.key);
    return [...keys, 'actions'];
  });

  get dataSource() { return this._tableDataSource; }

  // --- VINCULACIÓN ---
  // ⚠️ IMPORTANTE: Para paginación de servidor, NO asignamos el paginador al DataSource
  // porque si lo hacemos, el DataSource intentará paginar localmente y ocultará los datos.
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  //
  setData(data: any[]) {
    if (isPlatformBrowser(this.platformId)) {
      // Forzamos una nueva referencia para que la tabla se refresque sí o sí
      this._tableDataSource.data = [...data];
      
      // Si usas MatSort, es vital re-vincularlo si la data cambia radicalmente
      if (this.sort) {
        this._tableDataSource.sort = this.sort;
      }
    }
  }

  // --- MANEJO DE EVENTOS ---

  // Este método debe ser llamado desde el HTML de este componente genérico:
  // <mat-paginator (page)="handlePageEvent($event)" ...></mat-paginator>
  handlePageEvent(event: any) {
    this.onPageChangeEvent.emit({
      pageIndex: event.pageIndex,
      pageSize: event.pageSize
    });
  }

  // Búsqueda avanzada
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // Emitimos el filtro para que el padre haga la consulta al Backend
    this.onSearchEvent.emit({ title: filterValue }); 
  }

  onCreate() { this.onCreateEvent.emit(); }
  onEdit(row: any) { this.onEditEvent.emit(row); }
  onDelete(row: any) { this.onDeleteEvent.emit(row); }
  // --- MÉTODO NUEVO ---
  onRowClick(row: any) { this.rowClick.emit(row); }

  goBack(): void { this.router.navigate(['/maintenance']); }
}