import { useEffect, useState } from 'react';
import { getPerfumes } from '../services/api';
import type {
  PaginationMeta,
  Perfume,
  PerfumesQuery,
} from '../types/perfume';

const EMPTY_META: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 1,
  disponibles: 0,
  agotados: 0,
};

export function usePerfumes(query: PerfumesQuery = {}) {
  const page = query.page ?? 1;
  const limit = query.limit ?? 12;
  const search = query.search ?? '';
  const stock = query.stock ?? 'all';
  const sortBy = query.sortBy ?? 'default';

  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(EMPTY_META);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelado = false;

    const timer = setTimeout(() => {
      setCargando(true);

      getPerfumes({ page, limit, search, stock, sortBy })
        .then((respuesta) => {
          if (!cancelado) {
            setPerfumes(respuesta.data);
            setMeta(respuesta.meta);
            setError(null);
          }
        })
        .catch((err: unknown) => {
          if (!cancelado) {
            setError(
              err instanceof Error
                ? err.message
                : 'No se pudo conectar con el servidor.',
            );
          }
        })
        .finally(() => {
          if (!cancelado) setCargando(false);
        });
    }, search.trim() ? 250 : 0);

    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [page, limit, search, stock, sortBy, reloadKey]);

  function recargar() {
    setReloadKey((prev) => prev + 1);
  }

  return { perfumes, meta, cargando, error, setError, recargar };
}
