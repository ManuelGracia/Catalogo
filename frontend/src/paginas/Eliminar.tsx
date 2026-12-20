import { useEffect, useState } from 'react';
import { PerfumeCard } from '../componentes/PerfumeCard';
import { BarraBusqueda } from '../componentes/BarraBusqueda';
import { deletePerfume, getPerfumes } from '../services/api';
import type { Perfume } from '../types/perfume';

export function Eliminar() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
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

  async function handleDelete(perfume: Perfume) {
    const confirmado = window.confirm(
      `¿Eliminar "${perfume.nombre}" de ${perfume.marca}? Esta acción no se puede deshacer.`,
    );
    if (!confirmado) return;

    setEliminandoId(perfume.id);
    setError(null);
    setAviso(null);

    try {
      await deletePerfume(perfume.id);
      setPerfumes((prev) => prev.filter((p) => p.id !== perfume.id));
      setAviso(`Se eliminó "${perfume.nombre}" del catálogo.`);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo eliminar el perfume.',
      );
    } finally {
      setEliminandoId(null);
    }
  }

  const query = busqueda.trim().toLowerCase();
  const filtrados = perfumes.filter(
    (p) =>
      p.nombre.toLowerCase().includes(query) ||
      p.marca.toLowerCase().includes(query),
  );

  return (
    <section>
      <div className="page-heading">
        <h1>Eliminar perfume</h1>
        <p className="stats">
          Selecciona una fragancia para quitarla permanentemente del catálogo.
        </p>
      </div>

      {aviso && <div className="banner-success">{aviso}</div>}
      {error && (
        <div className="banner-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="controls-bar">
        <BarraBusqueda value={busqueda} onChange={setBusqueda} />
      </div>

      {cargando ? (
        <p className="state-message">Cargando fragancias...</p>
      ) : filtrados.length === 0 ? (
        <div className="empty-state">
          <p>
            {perfumes.length === 0
              ? 'No hay perfumes para eliminar.'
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
    </section>
  );
}
