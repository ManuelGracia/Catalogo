import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Concentracion, Perfume, PerfumePayload } from '../types/perfume';

interface FormState {
  nombre: string;
  marca: string;
  concentracion: Concentracion;
  precio: string;
  tamano_ml: string;
  en_stock: boolean;
}

interface PerfumeModalProps {
  editingPerfume: Perfume | null;
  onClose: () => void;
  onSave: (payload: PerfumePayload, editingId: number | null) => Promise<void>;
}

const CONCENTRACIONES: Concentracion[] = ['EDT', 'EDP', 'Parfum', 'Extrait'];

function getInitialForm(perfume: Perfume | null): FormState {
  if (!perfume) {
    return {
      nombre: '',
      marca: '',
      concentracion: 'EDP',
      precio: '',
      tamano_ml: '100',
      en_stock: true,
    };
  }

  return {
    nombre: perfume.nombre,
    marca: perfume.marca,
    concentracion: perfume.concentracion,
    precio: String(Number(perfume.precio)),
    tamano_ml: String(perfume.tamano_ml),
    en_stock: perfume.en_stock,
  };
}

export function PerfumeModal({
  editingPerfume,
  onClose,
  onSave,
}: PerfumeModalProps) {
  const [form, setForm] = useState<FormState>(() =>
    getInitialForm(editingPerfume),
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isEditing = editingPerfume !== null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    const payload: PerfumePayload = {
      nombre: form.nombre.trim(),
      marca: form.marca.trim(),
      concentracion: form.concentracion,
      precio: Number(form.precio),
      tamano_ml: Number(form.tamano_ml),
      en_stock: form.en_stock,
    };

    try {
      await onSave(payload, editingPerfume?.id ?? null);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : 'Ocurrió un error al guardar.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? 'Editar perfume' : 'Nuevo perfume'}</h2>
          <button
            type="button"
            className="btn-close"
            aria-label="Cerrar"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="form">
          <label className="field">
            <span>Nombre</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Sauvage"
            />
          </label>

          <label className="field">
            <span>Marca</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={form.marca}
              onChange={(e) => setForm({ ...form, marca: e.target.value })}
              placeholder="Ej. Dior"
            />
          </label>

          <div className="form-row">
            <label className="field">
              <span>Concentración</span>
              <select
                value={form.concentracion}
                onChange={(e) =>
                  setForm({
                    ...form,
                    concentracion: e.target.value as Concentracion,
                  })
                }
              >
                {CONCENTRACIONES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Tamaño (ml)</span>
              <input
                type="number"
                required
                min={10}
                step={1}
                value={form.tamano_ml}
                onChange={(e) =>
                  setForm({ ...form, tamano_ml: e.target.value })
                }
              />
            </label>
          </div>

          <label className="field">
            <span>Precio</span>
            <input
              type="number"
              required
              min={0}
              step="0.01"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              placeholder="2800.00"
            />
          </label>

          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.en_stock}
              onChange={(e) => setForm({ ...form, en_stock: e.target.checked })}
            />
            <span>Disponible en stock</span>
          </label>

          {formError && <p className="form-error">{formError}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Crear perfume'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
