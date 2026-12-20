export type Concentracion = 'EDP' | 'EDT' | 'Parfum' | 'Extrait';

export interface Perfume {
  id: number;
  nombre: string;
  marca: string;
  concentracion: Concentracion;
  precio: string | number;
  tamano_ml: number;
  en_stock: boolean;
}

export interface PerfumePayload {
  nombre: string;
  marca: string;
  concentracion: Concentracion;
  precio: number;
  tamano_ml: number;
  en_stock: boolean;
}

