import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { MaestroListComponent } from './components/maestro-list/maestro-list.component';
import { MaestroFormComponent } from './components/maestro-form/maestro-form.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/maestros', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'maestros', component: MaestroListComponent, canActivate: [AuthGuard] },
  { path: 'maestros/crear', component: MaestroFormComponent, canActivate: [AuthGuard] },
  { path: 'maestros/editar/:id', component: MaestroFormComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/maestros' }
];
