import { useState } from 'react';
import { BarraBusqueda } from '../componentes/BarraBusqueda';
import { Paginacion } from '../componentes/Paginacion';
import { PerfumeCard } from '../componentes/PerfumeCard';
import { usePerfumes } from '../hooks/usePerfumes';
import { deletePerfume } from '../services/api';
import type { Perfume } from '../types/perfume';

const ITEMS_POR_PAGINA = 12;

export function Eliminar() {
  const [busqueda, setBusqueda] = useState('');
  const [page, setPage] = useState(1);
  const [aviso, setAviso] = useState<string | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  const { perfumes, meta, cargando, error, setError, recargar } = usePerfumes({
    page,
    limit: ITEMS_POR_PAGINA,
    search: busqueda,
  });

  function handleSearchChange(value: string) {
    setBusqueda(value);
    setPage(1);
  }

  async function handleDelete(perfume: Perfume) {
    const confirmado = window.confirm(
      `¿Eliminar "${perfume.nombre}" de ${perfume.marca} del catálogo? El registro se conservará en la base de datos (borrado lógico).`,
    );
    if (!confirmado) return;

    setEliminandoId(perfume.id);
    setError(null);
    setAviso(null);

    try {
      await deletePerfume(perfume.id);
      setAviso(`Se dio de baja "${perfume.nombre}" del catálogo.`);
      if (perfumes.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        recargar();
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo eliminar el perfume.',
      );
    } finally {
      setEliminandoId(null);
    }
  }

  const totalCatalogo = meta.disponibles + meta.agotados;

  return (
    <section>
      <div className="page-heading">
        <h1>Eliminar perfume</h1>
        <p className="stats">
          Da de baja una fragancia del catálogo (se aplica borrado lógico).
        </p>
      </div>

      {aviso && <div className="banner-success">{aviso}</div>}
      {error && (
        <div className="banner-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="controls-bar">
        <BarraBusqueda value={busqueda} onChange={handleSearchChange} />
      </div>

      {cargando ? (
        <p className="state-message">Cargando fragancias...</p>
      ) : perfumes.length === 0 ? (
        <div className="empty-state">
          <p>
            {totalCatalogo === 0
              ? 'No hay perfumes para eliminar.'
              : 'No se encontraron perfumes con esa búsqueda.'}
          </p>
        </div>
      ) : (
        <div className="grid">
          {perfumes.map((perfume) => (
            <PerfumeCard
              key={perfume.id}
              perfume={perfume}
              actions={
                <button
                  type="button"
                  className="btn-danger"
                  disabled={eliminandoId === perfume.id}
                  onClick={() => void handleDelete(perfume)}
                >
                  {eliminandoId === perfume.id ? 'Eliminando...' : 'Eliminar'}
                </button>
              }
            />
          ))}
        </div>
      )}

      {!cargando && !error && (
        <Paginacion meta={meta} onPageChange={setPage} />
      )}
    </section>
  );
}
