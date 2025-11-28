import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { MaestroService } from '../../services/maestro.service';
import { Maestro } from '../../models/maestro.model';
import { Detalle } from '../../models/detalle.model';
import { DetalleDialogComponent } from '../detalle-dialog/detalle-dialog.component';

// Validador personalizado para NIT con módulo 11
function validarNITModulo11(control: AbstractControl) {
  if (!control.value) return null;

  const nit = control.value.toString();

  if (nit.length !== 10 || !/^\d+$/.test(nit)) {
    return { nitInvalido: true };
  }

  const pesos = [7, 6, 5, 4, 3, 2, 7, 6, 5, 4];
  let suma = 0;

  for (let i = 0; i < 9; i++) {
    suma += parseInt(nit[i]) * pesos[i];
  }

  let digito = 11 - (suma % 11);
  if (digito === 11) digito = 0;
  if (digito === 10) digito = 9;

  if (digito !== parseInt(nit[9])) {
    return { nitInvalido: true };
  }

  return null;
}

@Component({
  selector: 'app-maestro-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule,
    MatTableModule,
    MatSelectModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './maestro-form.component.html',
  styleUrls: ['./maestro-form.component.scss']
})
export class MaestroFormComponent implements OnInit {
  form!: FormGroup;
  detalles: Detalle[] = [];
  displayedColumns: string[] = ['tipo', 'organizacion', 'credencial', 'año', 'acciones'];
  dataSource = new MatTableDataSource<Detalle>();
  modo: 'crear' | 'editar' | 'ver' = 'crear';
  maestroId?: number;

  tiposCredencial = [
    { value: 'GED', label: 'Diversificado' },
    { value: 'BACHELORS', label: 'Licenciatura' },
    { value: 'MASTERS', label: 'Maestría' },
    { value: 'PhD', label: 'Doctorado' },
    { value: 'CERT', label: 'Certificación' }
  ];

  constructor(
    private fb: FormBuilder,
    private maestroService: MaestroService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<MaestroFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Maestro | null
  ) { }

  ngOnInit() {
    this.inicializarFormulario();

    if (this.data) {
      if ((this.data as any).modo === 'ver') {
        this.modo = 'ver';
        this.form.disable();
      } else {
        this.modo = 'editar';
        this.maestroId = this.data.id;
      }
      this.cargarDatos();
    }
  }

  inicializarFormulario() {
    this.form = this.fb.group({
      id: [{value: '', disabled: true}],
      nit: ['', [Validators.required, Validators.maxLength(10), validarNITModulo11]],
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/)]],
      address: ['', Validators.maxLength(100)],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]]
    });
  }

  cargarDatos() {
    if (this.data) {
      this.form.patchValue({
        id: this.data.id,
        nit: this.data.nit,
        name: this.data.name,
        address: this.data.address,
        phoneNumber: this.data.phoneNumber
      });

      if (this.data.detalles) {
        this.detalles = [...this.data.detalles];
        this.dataSource.data = this.detalles;
      }
    }
  }

  agregarDetalle() {
    const dialogRef = this.dialog.open(DetalleDialogComponent, {
      width: '500px',
      data: null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.detalles.push(result);
        this.dataSource.data = [...this.detalles];
      }
    });
  }

  editarDetalle(index: number) {
    const dialogRef = this.dialog.open(DetalleDialogComponent, {
      width: '500px',
      data: this.detalles[index]
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.detalles[index] = result;
        this.dataSource.data = [...this.detalles];
      }
    });
  }

  eliminarDetalle(index: number) {
    this.detalles.splice(index, 1);
    this.dataSource.data = [...this.detalles];
  }

  guardar() {
    console.log("=== GUARDANDO ===");

    if (this.form.invalid) {
      let mensajeError = 'Por favor completa todos los campos requeridos';

      // Validar NIT
      const nitControl = this.form.get('nit');
      if (nitControl?.hasError('required')) {
        mensajeError = 'El NIT es requerido';
      } else if (nitControl?.hasError('maxlength')) {
        mensajeError = 'El NIT debe tener máximo 10 caracteres';
      } else if (nitControl?.hasError('nitInvalido')) {
        mensajeError = 'El NIT no es válido';
      }
      // Validar Nombre
      else if (this.form.get('name')?.hasError('required')) {
        mensajeError = 'El nombre es requerido';
      } else if (this.form.get('name')?.hasError('minlength')) {
        mensajeError = 'El nombre debe tener mínimo 3 caracteres';
      } else if (this.form.get('name')?.hasError('maxlength')) {
        mensajeError = 'El nombre debe tener máximo 60 caracteres';
      } else if (this.form.get('name')?.hasError('pattern')) {
        mensajeError = 'El nombre solo puede contener letras del alfabeto español y espacios';
      }
      // Validar Teléfono
      else if (this.form.get('phoneNumber')?.hasError('required')) {
        mensajeError = 'El teléfono es requerido';
      } else if (this.form.get('phoneNumber')?.hasError('pattern')) {
        mensajeError = 'El número de teléfono debe tener exactamente 8 dígitos';
      }

      this.snackBar.open(mensajeError, 'Cerrar', { duration: 5000, panelClass: ['snackbar-error'] });
      return;
    }

    if (this.detalles.length === 0) {
      this.snackBar.open('Debe agregar al menos una credencial educativa', 'Cerrar', { duration: 5000, panelClass: ['snackbar-error'] });
      return;
    }

    const maestro: Maestro = {
      ...this.form.value,
      detalles: this.detalles
    };

    if (this.modo === 'crear') {
      this.maestroService.crearMaestro(maestro).subscribe({
        next: () => {
          this.snackBar.open('✓ Maestro creado exitosamente', 'Cerrar', { duration: 4000, panelClass: ['snackbar-success'] });
          this.dialogRef.close(true);
        },
        error: (error: any) => {
          let mensajeError = 'Error al crear maestro';
          if (error?.error?.message) {
            mensajeError = error.error.message;
          } else if (error?.message && error.message.includes('400')) {
            mensajeError = 'El NIT ya existe en la base de datos';
          }
          this.snackBar.open(mensajeError, 'Cerrar', { duration: 5000, panelClass: ['snackbar-error'] });
        }
      });
    } else if (this.modo === 'editar') {
      this.maestroService.actualizarMaestro(this.maestroId!, maestro).subscribe({
        next: () => {
          this.snackBar.open('✓ Maestro actualizado exitosamente', 'Cerrar', { duration: 4000, panelClass: ['snackbar-success'] });
          this.dialogRef.close(true);
        },
        error: (error: any) => {
          let mensajeError = 'Error al actualizar maestro';
          if (error?.error?.message) {
            mensajeError = error.error.message;
          } else if (error?.message && error.message.includes('400')) {
            mensajeError = 'Error al actualizar maestro. Verifica los datos';
          }
          this.snackBar.open(mensajeError, 'Cerrar', { duration: 5000, panelClass: ['snackbar-error'] });
        }
      });
    }
  }

  obtenerTipo(type: string): string {
    const tipo = this.tiposCredencial.find(t => t.value === type);
    return tipo ? tipo.label : '';
  }

  cancelar() {
    this.dialogRef.close(false);
  }
}
