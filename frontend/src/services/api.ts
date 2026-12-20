import type {
  PaginatedPerfumes,
  Perfume,
  PerfumePayload,
  PerfumesQuery,
} from '../types/perfume';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const API_URL = `${API_BASE_URL}/perfumes`;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let mensaje = `Error ${res.status}`;
    try {
      const body = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) {
        mensaje = body.message.join(', ');
      } else if (body.message) {
        mensaje = body.message;
      }
    } catch {
      // Si el cuerpo no es JSON válido, conservamos "Error <status>".
    }
    throw new Error(mensaje);
  }
  return res.json() as Promise<T>;
}

export async function getPerfumes(
  query: PerfumesQuery = {},
): Promise<PaginatedPerfumes> {
  const params = new URLSearchParams();
  if (query.page !== undefined) params.set('page', String(query.page));
  if (query.limit !== undefined) params.set('limit', String(query.limit));
  if (query.search?.trim()) params.set('search', query.search.trim());
  if (query.stock && query.stock !== 'all') params.set('stock', query.stock);
  if (query.sortBy && query.sortBy !== 'default') {
    params.set('sortBy', query.sortBy);
  }

  const queryString = params.toString();
  const url = queryString ? `${API_URL}?${queryString}` : API_URL;
  const res = await fetch(url);
  return handleResponse<PaginatedPerfumes>(res);
}

export async function getPerfumeById(id: number): Promise<Perfume> {
  const res = await fetch(`${API_URL}/${id}`);
  return handleResponse<Perfume>(res);
}

export async function createPerfume(datos: PerfumePayload): Promise<Perfume> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  return handleResponse<Perfume>(res);
}

export async function updatePerfume(
  id: number,
  datos: Partial<PerfumePayload>,
): Promise<Perfume> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  return handleResponse<Perfume>(res);
}

export async function deletePerfume(
  id: number,
): Promise<{ deleted: boolean; id: number }> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse<{ deleted: boolean; id: number }>(res);
}
