import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarraBusqueda } from '../componentes/BarraBusqueda';
import { Paginacion } from '../componentes/Paginacion';
import { PerfumeCard } from '../componentes/PerfumeCard';
import { usePerfumes } from '../hooks/usePerfumes';
import { API_BASE_URL } from '../services/api';
import type { SortOption, StockFilter } from '../types/perfume';

interface LocationState {
  aviso?: string;
}

const ITEMS_POR_PAGINA = 6;

export function Catalogo() {
  const location = useLocation();
  const aviso = (location.state as LocationState | null)?.aviso ?? null;

  const [busqueda, setBusqueda] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [filtroStock, setFiltroStock] = useState<StockFilter>('all');
  const [groupByStock, setGroupByStock] = useState(false);
  const [page, setPage] = useState(1);

  const {
    perfumes,
    meta,
    cargando,
    error: errorConexion,
  } = usePerfumes({
    page,
    limit: ITEMS_POR_PAGINA,
    search: busqueda,
    stock: filtroStock,
    sortBy,
  });

  const totalCatalogo = meta.disponibles + meta.agotados;
  const hayFiltrosActivos = busqueda.trim() !== '' || filtroStock !== 'all';
  const listaDisponibles = perfumes.filter((p) => p.en_stock);
  const listaAgotados = perfumes.filter((p) => !p.en_stock);

  function handleSearchChange(value: string) {
    setBusqueda(value);
    setPage(1);
  }

  function handleSortChange(value: SortOption) {
    setSortBy(value);
    setPage(1);
  }

  function handleStockChange(value: StockFilter) {
    setFiltroStock(value);
    setPage(1);
  }

  return (
    <section>
      {aviso && <div className="banner-success">{aviso}</div>}

      <div className="controls-bar">
        <BarraBusqueda value={busqueda} onChange={handleSearchChange} />

        <div className="filters-group">
          <label className="control-field">
            <span>Ordenar por</span>
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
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
              onChange={(e) => handleStockChange(e.target.value as StockFilter)}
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
            <span>Separar disponibles y agotados (en esta página)</span>
          </label>
        ) : (
          <span />
        )}

        {!cargando && !errorConexion && (
          <p className="stats-inline">
            {totalCatalogo} fragancias · {meta.disponibles} disponibles ·{' '}
            {meta.agotados} agotadas
          </p>
        )}
      </div>

      {errorConexion && (
        <div className="banner-error">
          <strong>Error de conexión:</strong> {errorConexion}. Verifica que tu
          backend en NestJS esté corriendo en <code>{API_BASE_URL}</code> con
          CORS habilitado.
        </div>
      )}

      {cargando ? (
        <p className="state-message">Cargando fragancias...</p>
      ) : perfumes.length === 0 ? (
        <div className="empty-state">
          <p>
            {totalCatalogo === 0 && !hayFiltrosActivos
              ? 'Tu catálogo todavía está vacío.'
              : 'No se encontraron perfumes con esos filtros.'}
          </p>
          {totalCatalogo === 0 && !hayFiltrosActivos && (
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
                No hay perfumes disponibles en esta página.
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
                No hay perfumes agotados en esta página.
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
          {perfumes.map((perfume) => (
            <PerfumeCard key={perfume.id} perfume={perfume} />
          ))}
        </div>
      )}

      {!cargando && !errorConexion && (
        <Paginacion meta={meta} onPageChange={setPage} />
      )}
    </section>
  );
}
