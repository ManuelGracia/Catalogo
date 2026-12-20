import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus(): { nombre: string; estado: string } {
    return {
      nombre: 'API Catálogo de Perfumes',
      estado: 'Activa',
    };
  }
}
