import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { PerfumeCard } from './components/PerfumeCard';
import { PerfumeModal } from './components/PerfumeModal';
import { SearchBar } from './components/SearchBar';
import {
  createPerfume,
  deletePerfume,
  getPerfumes,
  updatePerfume,
} from './services/api';
import type { Perfume, PerfumePayload } from './types/perfume';
import './App.css';

function App() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingPerfume, setEditingPerfume] = useState<Perfume | null>(null);

  useEffect(() => {
    let cancelled = false;

    getPerfumes()
      .then((data) => {
        if (!cancelled) {
          setPerfumes(data);
          setConnectionError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setConnectionError(
            err instanceof Error
              ? err.message
              : 'No se pudo conectar con el servidor.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const filteredPerfumes = perfumes.filter(
    (p) =>
      p.nombre.toLowerCase().includes(query) ||
      p.marca.toLowerCase().includes(query),
  );
  const inStockCount = perfumes.filter((p) => p.en_stock).length;

  function openCreateModal() {
    setEditingPerfume(null);
    setShowForm(true);
  }

  function openEditModal(perfume: Perfume) {
    setEditingPerfume(perfume);
    setShowForm(true);
  }

  function closeModal() {
    setShowForm(false);
    setEditingPerfume(null);
  }

  async function handleSave(payload: PerfumePayload, editingId: number | null) {
    if (editingId !== null) {
      const updated = await updatePerfume(editingId, payload);
      setPerfumes((prev) =>
        prev.map((p) => (p.id === editingId ? updated : p)),
      );
    } else {
      const created = await createPerfume(payload);
      setPerfumes((prev) => [...prev, created]);
    }
    setActionError(null);
    closeModal();
  }

  async function handleDelete(perfume: Perfume) {
    const confirmed = window.confirm(
      `¿Eliminar "${perfume.nombre}" de ${perfume.marca}?`,
    );
    if (!confirmed) return;

    setActionError(null);
    try {
      await deletePerfume(perfume.id);
      setPerfumes((prev) => prev.filter((p) => p.id !== perfume.id));
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : 'No se pudo eliminar el perfume.',
      );
    }
  }

  return (
    <div className="page">
      <Header
        total={perfumes.length}
        inStockCount={inStockCount}
        onCreate={openCreateModal}
      />

      <SearchBar value={search} onChange={setSearch} />

      {connectionError && (
        <div className="banner-error">
          <strong>Error de conexión:</strong> {connectionError}. Verifica que tu
          backend en NestJS esté corriendo en <code>http://localhost:3000</code>{' '}
          con CORS habilitado.
        </div>
      )}

      {actionError && (
        <div className="banner-error">
          <strong>Error:</strong> {actionError}
        </div>
      )}

      {loading ? (
        <p className="state-message">Cargando fragancias...</p>
      ) : filteredPerfumes.length === 0 ? (
        <div className="empty-state">
          <p>
            {perfumes.length === 0
              ? 'Tu catálogo todavía está vacío.'
              : 'No se encontraron perfumes con esa búsqueda.'}
          </p>
          {perfumes.length === 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={openCreateModal}
            >
              Agregar el primero
            </button>
          )}
        </div>
      ) : (
        <main className="grid">
          {filteredPerfumes.map((perfume) => (
            <PerfumeCard
              key={perfume.id}
              perfume={perfume}
              onEdit={openEditModal}
              onDelete={(item) => void handleDelete(item)}
            />
          ))}
        </main>
      )}

      {showForm && (
        <PerfumeModal
          editingPerfume={editingPerfume}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default App;
