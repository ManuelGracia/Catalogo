import { useNavigate } from 'react-router-dom';
import { PerfumeForm } from '../componentes/PerfumeForm';
import { createPerfume } from '../services/api';
import type { PerfumePayload } from '../types/perfume';

export function Agregar() {
  const navigate = useNavigate();

  async function handleCreate(payload: PerfumePayload) {
    const created = await createPerfume(payload);
    navigate('/', {
      state: { aviso: `Se agregó "${created.nombre}" al catálogo.` },
    });
  }

  return (
    <section className="form-page">
      <div className="page-heading">
        <h1>Añadir perfume</h1>
        <p className="stats">Registra una nueva fragancia en el catálogo.</p>
      </div>

      <div className="form-card">
        <PerfumeForm
          submitLabel="Crear perfume"
          onSubmit={handleCreate}
          onCancel={() => navigate('/')}
        />
      </div>
    </section>
  );
}
