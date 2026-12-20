import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PerfumeCard } from '../componentes/PerfumeCard';
import { BarraBusqueda } from '../componentes/BarraBusqueda';
import { getPerfumes } from '../services/api';
import type { Perfume } from '../types/perfume';

type SortOption = 'default' | 'precio-asc' | 'precio-desc' | 'marca-asc';
type StockFilter = 'all' | 'available' | 'unavailable';

interface LocationState {
  aviso?: string;
}

function sortPerfumes(lista: Perfume[], sortBy: SortOption): Perfume[] {
  const copy = [...lista];

  if (sortBy === 'precio-asc') {
    copy.sort((a, b) => Number(a.precio) - Number(b.precio));
  } else if (sortBy === 'precio-desc') {
    copy.sort((a, b) => Number(b.precio) - Number(a.precio));
  } else if (sortBy === 'marca-asc') {
    copy.sort(
      (a, b) =>
        a.marca.localeCompare(b.marca, 'es', { sensitivity: 'base' }) ||
        a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }),
    );
  }

  return copy;
}

export function Catalogo() {
  const location = useLocation();
  const aviso = (location.state as LocationState | null)?.aviso ?? null;

  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorConexion, setErrorConexion] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [filtroStock, setFiltroStock] = useState<StockFilter>('all');
  const [groupByStock, setGroupByStock] = useState(false);

  useEffect(() => {
    let cancelado = false;

    getPerfumes()
      .then((data) => {
        if (!cancelado) {
          setPerfumes(data);
          setErrorConexion(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelado) {
          setErrorConexion(
            err instanceof Error
              ? err.message
              : 'No se pudo conectar con el servidor.',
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
  const filtrados = perfumes.filter((p) => {
    const matchBusqueda =
      p.nombre.toLowerCase().includes(query) ||
      p.marca.toLowerCase().includes(query);
    if (!matchBusqueda) return false;

    if (filtroStock === 'available') return p.en_stock;
    if (filtroStock === 'unavailable') return !p.en_stock;
    return true;
  });

  const ordenados = sortPerfumes(filtrados, sortBy);
  const StockCount = perfumes.filter((p) => p.en_stock).length;
  const listaDisponibles = ordenados.filter((p) => p.en_stock);
  const listaAgotados = ordenados.filter((p) => !p.en_stock);

  return (
    <section>
      {aviso && <div className="banner-success">{aviso}</div>}

      <div className="controls-bar">
        <BarraBusqueda value={busqueda} onChange={setBusqueda} />

        <div className="filters-group">
          <label className="control-field">
            <span>Ordenar por</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="default">Orden original</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="marca-asc">Marca (A - Z)</option>
            </select>
          </label>

          <label className="control-field">
            <span>Disponibilidad</span>
            <select
              value={filtroStock}
              onChange={(e) => setFiltroStock(e.target.value as StockFilter)}
            >
              <option value="all">Todos</option>
              <option value="available">Solo disponibles</option>
              <option value="unavailable">Solo agotados</option>
            </select>
          </label>
        </div>
      </div>

      <div className="controls-meta">
        {filtroStock === 'all' ? (
          <label className="split-toggle">
            <input
              type="checkbox"
              checked={groupByStock}
              onChange={(e) => setGroupByStock(e.target.checked)}
            />
            <span>Separar disponibles y agotados</span>
          </label>
        ) : (
          <span />
        )}

        {!cargando && !errorConexion && (
          <p className="stats-inline">
            {perfumes.length} fragancias · {StockCount} disponibles ·{' '}
            {perfumes.length - StockCount} agotadas
          </p>
        )}
      </div>

      {errorConexion && (
        <div className="banner-error">
          <strong>Error de conexión:</strong> {errorConexion}. Verifica que tu
          backend en NestJS esté corriendo en <code>http://localhost:3000</code>{' '}
          con CORS habilitado.
        </div>
      )}

      {cargando ? (
        <p className="state-message">Cargando fragancias...</p>
      ) : ordenados.length === 0 ? (
        <div className="empty-state">
          <p>
            {perfumes.length === 0
              ? 'Tu catálogo todavía está vacío.'
              : 'No se encontraron perfumes con esos filtros.'}
          </p>
          {perfumes.length === 0 && (
            <Link to="/agregar" className="btn-secondary btn-link">
              Agregar el primero
            </Link>
          )}
        </div>
      ) : groupByStock && filtroStock === 'all' ? (
        <div className="stock-sections">
          <section className="stock-section">
            <h2 className="section-title">
              Disponibles <span>({listaDisponibles.length})</span>
            </h2>
            {listaDisponibles.length === 0 ? (
              <p className="section-empty">
                No hay perfumes disponibles con esta búsqueda.
              </p>
            ) : (
              <div className="grid">
                {listaDisponibles.map((perfume) => (
                  <PerfumeCard key={perfume.id} perfume={perfume} />
                ))}
              </div>
            )}
          </section>

          <section className="stock-section">
            <h2 className="section-title">
              Agotados <span>({listaAgotados.length})</span>
            </h2>
            {listaAgotados.length === 0 ? (
              <p className="section-empty">
                No hay perfumes agotados con esta búsqueda.
              </p>
            ) : (
              <div className="grid">
                {listaAgotados.map((perfume) => (
                  <PerfumeCard key={perfume.id} perfume={perfume} />
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="grid">
          {ordenados.map((perfume) => (
            <PerfumeCard key={perfume.id} perfume={perfume} />
          ))}
        </div>
      )}
    </section>
  );
}
