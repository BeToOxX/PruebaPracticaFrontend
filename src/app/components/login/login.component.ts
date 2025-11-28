import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSnackBarModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  username: string = '';
  password: string = '';
  loading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    // Si ya está autenticado, redirige al dashboard
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/maestros']);
    }
  }

  login() {
    if (!this.username || !this.password) {
      this.snackBar.open('Completa todos los campos', 'Cerrar', { duration: 3000, panelClass: ['snackbar-error'] });
      return;
    }

    this.loading = true;

    this.authService.login(this.username, this.password).subscribe({
      next: (response) => {
        this.loading = false;

        // Guardar el token
        this.authService.setToken(response.access_token);

        this.snackBar.open('✓ Sesión iniciada exitosamente', 'Cerrar', {
          duration: 2000,
          panelClass: ['snackbar-success']
        });

        // Redirigir al dashboard
        this.router.navigate(['/maestros']);
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open('Usuario o contraseña incorrectos', 'Cerrar', {
          duration: 3000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }
}
