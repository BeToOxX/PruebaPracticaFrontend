import { Detalle } from './detalle.model';

export interface Maestro {
  id?: number;
  nit: string;
  name: string;
  address?: string;
  phoneNumber?: string;
  detalles?: Detalle[];
}
