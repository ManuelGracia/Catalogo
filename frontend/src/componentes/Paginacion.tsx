import type { PaginationMeta } from '../types/perfume';

interface PaginacionProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Paginacion({ meta, onPageChange }: PaginacionProps) {
  if (meta.total === 0) return null;

  return (
    <nav className="pagination" aria-label="Paginación">
      <button
        type="button"
        className="btn-secondary"
        disabled={meta.page <= 1}
        onClick={() => onPageChange(meta.page - 1)}
      >
        Anterior
      </button>

      <span className="pagination-info">
        Página {meta.page} de {meta.totalPages} · {meta.total} resultados
      </span>

      <button
        type="button"
        className="btn-secondary"
        disabled={meta.page >= meta.totalPages}
        onClick={() => onPageChange(meta.page + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}
