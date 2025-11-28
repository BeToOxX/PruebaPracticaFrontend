import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Maestro } from '../models/maestro.model';

@Injectable({
  providedIn: 'root'
})
export class MaestroService {

  constructor(private apiService: ApiService) { }

  //Crear un nuevo maestro
  crearMaestro(maestro: Maestro): Observable<Maestro> {
    return this.apiService.post<Maestro>('/maestros', maestro);
  }

  // Obtener todos los maestros con paginación y filtro
  obtenerMaestros(page: number, size: number, nombre?: string, sortBy?: string, sortDirection?: string): Observable<any> {
    const params = {
      page,
      size,
      nombre: nombre || '',
      sortBy: sortBy || 'id',
      sortDirection: sortDirection || 'asc'
    };

    return this.apiService.get<any>('/maestros', params);
  }

  // Obtener un maestro por ID
  obtenerMaestroById(id: number): Observable<Maestro> {
    return this.apiService.get<Maestro>(`/maestros/${id}`);
  }

  //Actualizar un maestro
  actualizarMaestro(id: number, maestro: Maestro): Observable<Maestro> {
    return this.apiService.put<Maestro>(`/maestros/update/${id}`, maestro);
  }

  // Eliminar un maestro
  eliminarMaestro(id: number): Observable<any> {
    return this.apiService.delete<any>(`/maestros/${id}`);
  }
}
