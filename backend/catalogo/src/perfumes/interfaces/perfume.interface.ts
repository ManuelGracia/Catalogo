export interface Perfume {
  id: number;
  nombre: string;
  marca: string;
  concentracion: 'EDT' | 'EDP' | 'Parfum' | 'Extrait';
  precio: number;
  tamano_ml: number;
  en_stock: boolean;
}