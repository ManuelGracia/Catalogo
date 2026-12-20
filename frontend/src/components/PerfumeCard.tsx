import type { Perfume } from '../types/perfume';

interface PerfumeCardProps {
  perfume: Perfume;
  onEdit: (perfume: Perfume) => void;
  onDelete: (perfume: Perfume) => void;
}

function formatPrice(value: number | string): string {
  return `$${Number(value).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function PerfumeCard({ perfume, onEdit, onDelete }: PerfumeCardProps) {
  return (
    <article className="card">
      <div className="card-visual">
        <span className="pill">{perfume.concentracion}</span>
        <div className="bottle-monogram">
          {perfume.marca.slice(0, 1).toUpperCase()}
        </div>
        <span className="size-tag">{perfume.tamano_ml} ml</span>
      </div>

      <div className="card-body">
        <div className="card-top">
          <span className="brand">{perfume.marca}</span>
          <span
            className={`badge ${perfume.en_stock ? 'badge-ok' : 'badge-out'}`}
          >
            {perfume.en_stock ? 'Disponible' : 'Agotado'}
          </span>
        </div>

        <h2 className="card-title">{perfume.nombre}</h2>
        <p className="price">{formatPrice(perfume.precio)}</p>

        <div className="card-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onEdit(perfume)}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => onDelete(perfume)}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  );
}
