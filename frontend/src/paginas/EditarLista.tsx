import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarraBusqueda } from '../componentes/BarraBusqueda';
import { Paginacion } from '../componentes/Paginacion';
import { PerfumeCard } from '../componentes/PerfumeCard';
import { usePerfumes } from '../hooks/usePerfumes';

interface LocationState {
  aviso?: string;
}

const ITEMS_POR_PAGINA = 12;

export function EditarLista() {
  const location = useLocation();
  const aviso = (location.state as LocationState | null)?.aviso ?? null;

  const [busqueda, setBusqueda] = useState('');
  const [page, setPage] = useState(1);

  const { perfumes, meta, cargando, error } = usePerfumes({
    page,
    limit: ITEMS_POR_PAGINA,
    search: busqueda,
  });

  function handleSearchChange(value: string) {
    setBusqueda(value);
    setPage(1);
  }

  const totalCatalogo = meta.disponibles + meta.agotados;

  return (
    <section>
      <div className="page-heading">
        <h1>Editar perfume</h1>
        <p className="stats">Selecciona la fragancia que quieres modificar.</p>
      </div>

      {aviso && <div className="banner-success">{aviso}</div>}

      <div className="controls-bar">
        <BarraBusqueda value={busqueda} onChange={handleSearchChange} />
      </div>

      {error && (
        <div className="banner-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {cargando ? (
        <p className="state-message">Cargando fragancias...</p>
      ) : perfumes.length === 0 ? (
        <div className="empty-state">
          <p>
            {totalCatalogo === 0
              ? 'No hay perfumes para editar todavía.'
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
                <Link
                  to={`/editar/${perfume.id}`}
                  className="btn-secondary btn-link"
                >
                  Editar
                </Link>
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
