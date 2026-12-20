import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PerfumeForm } from '../componentes/PerfumeForm';
import { getPerfumeById, updatePerfume } from '../services/api';
import type { Perfume, PerfumePayload } from '../types/perfume';

export function EditarFormulario() {
  const { id } = useParams();
  const navigate = useNavigate();
  const idNumerico = Number(id);
  const idInvalido = !Number.isInteger(idNumerico) || idNumerico <= 0;

  const [perfume, setPerfume] = useState<Perfume | null>(null);
  const [cargando, setCargando] = useState(!idInvalido);
  const [error, setError] = useState<string | null>(
    idInvalido ? 'El ID del perfume no es válido.' : null,
  );

  useEffect(() => {
    if (idInvalido) return;

    let cancelado = false;

    getPerfumeById(idNumerico)
      .then((data) => {
        if (!cancelado) {
          setPerfume(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelado) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el perfume.',
          );
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [idNumerico, idInvalido]);

  async function handleUpdate(payload: PerfumePayload) {
    const updated = await updatePerfume(idNumerico, payload);
    navigate('/editar', {
      state: { aviso: `Se actualizaron los datos de "${updated.nombre}".` },
    });
  }

  return (
    <section className="form-page">
      <div className="page-heading">
        <h1>{perfume ? `Editar "${perfume.nombre}"` : 'Editar perfume'}</h1>
        <p className="stats">
          Modifica los campos necesarios y guarda los cambios.
        </p>
      </div>

      {cargando ? (
        <p className="state-message">Cargando perfume...</p>
      ) : error || !perfume ? (
        <div className="empty-state">
          <div className="banner-error">
            <strong>Error:</strong> {error ?? 'Perfume no encontrado.'}
          </div>
          <Link to="/editar" className="btn-secondary btn-link">
            Volver a la lista
          </Link>
        </div>
      ) : (
        <div className="form-card">
          <PerfumeForm
            key={perfume.id}
            initialData={perfume}
            submitLabel="Guardar cambios"
            onSubmit={handleUpdate}
            onCancel={() => navigate('/editar')}
          />
        </div>
      )}
    </section>
  );
}
