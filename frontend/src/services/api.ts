import type { Perfume, PerfumePayload } from '../types/perfume';

const API_URL = 'http://localhost:3000/perfumes';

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

export async function getPerfumes(): Promise<Perfume[]> {
    const res = await fetch(API_URL);
    return handleResponse<Perfume[]>(res);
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

export async function deletePerfume(id: number): Promise<{ deleted: boolean; id: number }> {
    const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    return handleResponse<{ deleted: boolean; id: number }>(res);
}
