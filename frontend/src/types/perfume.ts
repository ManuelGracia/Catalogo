export type Concentracion = 'EDP' | 'EDT' | 'Parfum' | 'Extrait';
export type SortOption = 'default' | 'precio-asc' | 'precio-desc' | 'marca-asc';
export type StockFilter = 'all' | 'available' | 'unavailable';

export interface Perfume {
  id: number;
  nombre: string;
  marca: string;
  concentracion: Concentracion;
  precio: number;
  tamano_ml: number;
  en_stock: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface PerfumePayload {
  nombre: string;
  marca: string;
  concentracion: Concentracion;
  precio: number;
  tamano_ml: number;
  en_stock: boolean;
}

export interface PerfumesQuery {
  page?: number;
  limit?: number;
  search?: string;
  stock?: StockFilter;
  sortBy?: SortOption;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  disponibles: number;
  agotados: number;
}

export interface PaginatedPerfumes {
  data: Perfume[];
  meta: PaginationMeta;
}
