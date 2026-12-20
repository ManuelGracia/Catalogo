import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PerfumeCard } from '../componentes/PerfumeCard';
import { BarraBusqueda } from '../componentes/BarraBusqueda';
import { getPerfumes } from '../services/api';
import type { Perfume } from '../types/perfume';

interface LocationState {
  aviso?: string;
}

export function EditarLista() {
  const location = useLocation();
  const aviso = (location.state as LocationState | null)?.aviso ?? null;

  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    let cancelado = false;

    getPerfumes()
      .then((data) => {
        if (!cancelado) {
          setPerfumes(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelado) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el catálogo.',
          );
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  const query = busqueda.trim().toLowerCase();
  const filtrados = perfumes.filter(
    (p) =>
      p.nombre.toLowerCase().includes(query) ||
      p.marca.toLowerCase().includes(query),
  );

  return (
    <section>
      <div className="page-heading">
        <h1>Editar perfume</h1>
        <p className="stats">Selecciona la fragancia que quieres modificar.</p>
      </div>

      {aviso && <div className="banner-success">{aviso}</div>}

      <div className="controls-bar">
        <BarraBusqueda value={busqueda} onChange={setBusqueda} />
      </div>

      {error && (
        <div className="banner-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {cargando ? (
        <p className="state-message">Cargando fragancias...</p>
      ) : filtrados.length === 0 ? (
        <div className="empty-state">
          <p>
            {perfumes.length === 0
              ? 'No hay perfumes para editar todavía.'
              : 'No se encontraron perfumes con esa búsqueda.'}
          </p>
        </div>
      ) : (
        <div className="grid">
          {filtrados.map((perfume) => (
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
    </section>
  );
}
