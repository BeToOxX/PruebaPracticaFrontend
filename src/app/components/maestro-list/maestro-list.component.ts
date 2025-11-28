import { Component, OnInit, ViewChild, AfterViewInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule, MatSort, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { MaestroService } from '../../services/maestro.service';
import { Maestro } from '../../models/maestro.model';
import { MaestroFormComponent } from '../maestro-form/maestro-form.component';

@Component({
  selector: 'app-maestro-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,

  ],
  templateUrl: './maestro-list.component.html',
  styleUrls: ['./maestro-list.component.scss']
})
export class MaestroListComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['id', 'nit', 'name', 'address', 'phoneNumber', 'acciones'];
  dataSource = new MatTableDataSource<Maestro>();

  searchTerm = '';
  pageSize = 5;
  pageIndex = 0;
  totalElements = 0;
  sortBy = 'id';
  sortDirection = 'asc';
  private searchSubject = new Subject<string>();

  constructor(
    private maestroService: MaestroService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    // Configurar búsqueda en tiempo real
    this.searchSubject.pipe(
      debounceTime(300), // Espera 300ms después de dejar de escribir
      distinctUntilChanged() // Solo si cambió el valor
    ).subscribe(searchTerm => {
      this.searchTerm = searchTerm;
      this.pageIndex = 0;
      this.cargarMaestros();
    });
    this.cargarMaestros();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  onSearchChange(term: string) {
    this.searchSubject.next(term);
  }

  cargarMaestros() {
    this.maestroService.obtenerMaestros(
      this.pageIndex,
      this.pageSize,
      this.searchTerm,
      this.sortBy,
      this.sortDirection
    ).subscribe({
      next: (response: any) => {
        const datos = response.contents || response.content || [];
        this.dataSource.data = datos;
        this.totalElements = response.totalElements || 0;

        // Fuerza la actualización del paginator DESPUÉS de un pequeño delay
        setTimeout(() => {
          if (this.paginator) {
            this.paginator.length = this.totalElements;
            this.paginator.pageIndex = this.pageIndex;
            this.paginator.pageSize = this.pageSize;
          }
        }, 100);
      },
      error: (error) => {
        console.error('Error al cargar maestros:', error);
        this.snackBar.open('Error al cargar los maestros', 'Cerrar', {
          duration: 5000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }

  onPageChange(event: PageEvent) {
    console.log('Cambio de página:', event);
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarMaestros();
  }

  onSortChange(event: Sort) {
    this.sortBy = event.active;
    this.sortDirection = event.direction === 'desc' ? 'desc' : 'asc';
    this.pageIndex = 0;
    this.cargarMaestros();
  }

  filtrar() {
    this.pageIndex = 0;
    this.cargarMaestros();
  }

  limpiarFiltro() {
    this.searchTerm = '';
    this.filtrar();
  }

  get totalPages(): number {
    return Math.ceil(this.totalElements / this.pageSize);
  }

  irAPaginaPrimera() {
    this.pageIndex = 0;
    this.cargarMaestros();
  }

  irAPaginaAnterior() {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.cargarMaestros();
    }
  }

  irAPaginaSiguiente() {
    if (this.pageIndex < this.totalPages - 1) {
      this.pageIndex++;
      this.cargarMaestros();
    }
  }

  irAPaginaUltima() {
    this.pageIndex = this.totalPages - 1;
    this.cargarMaestros();
  }

  onPageSizeChange() {
    this.pageIndex = 0;
    this.cargarMaestros();
  }

  abrirFormulario(maestro?: Maestro) {
    const dialogRef = this.dialog.open(MaestroFormComponent, {
      width: '600px',
      data: maestro || null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.pageIndex = 0;
        this.cargarMaestros();
      }
    });
  }

  editarMaestro(maestro: Maestro) {
    this.abrirFormulario(maestro);
  }

  eliminarMaestro(maestro: Maestro) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { nombre: maestro.name }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.maestroService.eliminarMaestro(maestro.id!).subscribe({
          next: () => {
            this.snackBar.open('✓ Maestro eliminado exitosamente', 'Cerrar', {
              duration: 4000,
              panelClass: ['snackbar-success']
            });
            this.pageIndex = 0;
            this.cargarMaestros();
          },
          error: (error) => {
            console.error('Error al eliminar:', error);
            let mensajeError = 'Error al eliminar el maestro';
            if (error?.error?.message) {
              mensajeError = error.error.message;
            }
            this.snackBar.open(mensajeError, 'Cerrar', {
              duration: 5000,
              panelClass: ['snackbar-error']
            });
          }
        });
      }
    });
  }

  verMaestro(maestro: Maestro) {
    const dialogRef = this.dialog.open(MaestroFormComponent, {
      width: '600px',
      data: { ...maestro, modo: 'ver' }
    });

    dialogRef.afterClosed().subscribe(result => {
      this.pageIndex = 0;
      this.cargarMaestros();
    });
  }
}

// ========== DIÁLOGO DE CONFIRMACIÓN INLINE ==========
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Confirmar eliminación</h2>
    <mat-dialog-content>
      <p>¿Está seguro de que desea eliminar a <strong>{{ data.nombre }}</strong>?</p>
      <p style="color: #999; font-size: 12px; margin-top: 10px;">Esta acción no se puede deshacer.</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancelar</button>
      <button mat-raised-button color="warn" (click)="onConfirm()">Eliminar</button>
    </mat-dialog-actions>
  `,
  styles: [`
    p {
      margin: 8px 0;
    }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  onCancel() {
    this.dialogRef.close(false);
  }

  onConfirm() {
    this.dialogRef.close(true);
  }
}
