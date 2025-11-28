import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';

import { Detalle } from '../../models/detalle.model';

@Component({
  selector: 'app-detalle-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule,
    MatSelectModule
  ],
  templateUrl: './detalle-dialog.component.html',
  styleUrls: ['./detalle-dialog.component.scss']
})
export class DetalleDialogComponent implements OnInit {
  form!: FormGroup;
  tiposCredencial = [
    { value: 'GED', label: 'Diversificado' },
    { value: 'BACHELORS', label: 'Licenciatura' },
    { value: 'MASTERS', label: 'Maestría' },
    { value: 'PhD', label: 'Doctorado' },
    { value: 'CERT', label: 'Certificación' }
  ];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<DetalleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Detalle | null
  ) { }

  ngOnInit() {
    this.inicializarFormulario();
    if (this.data) {
      this.cargarDatos();
    }
  }

  inicializarFormulario() {
    this.form = this.fb.group({
      type: ['', Validators.required],
      organization: ['', [Validators.required, Validators.maxLength(60)]],
      acquiredCredential: ['', [Validators.required, Validators.maxLength(100)]],
      year: ['', [Validators.required, Validators.min(1900)]]
    });
  }

  cargarDatos() {
    if (this.data) {
      this.form.patchValue({
        type: this.data.type,
        organization: this.data.organization,
        acquiredCredential: this.data.acquiredCredential,
        year: this.data.year
      });
    }
  }

  guardar() {
    if (this.form.invalid) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    const detalle: Detalle = this.form.value;
    this.dialogRef.close(detalle);
  }

  cancelar() {
    this.dialogRef.close(null);
  }
}
