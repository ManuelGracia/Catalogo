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

interface PerfumeFormProps {
  initialData?: Perfume;
  submitLabel: string;
  onSubmit: (payload: PerfumePayload) => Promise<void>;
  onCancel?: () => void;
}

const CONCENTRACIONES: Concentracion[] = ['EDT', 'EDP', 'Parfum', 'Extrait'];

function getInitialForm(perfume?: Perfume): FormState {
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

export function PerfumeForm({
  initialData,
  submitLabel,
  onSubmit,
  onCancel,
}: PerfumeFormProps) {
  const [form, setForm] = useState<FormState>(() =>
    getInitialForm(initialData),
  );
  const [enviando, setEnviando] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);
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
      await onSubmit(payload);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : 'Ocurrió un error al guardar.',
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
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
            onChange={(e) => setForm({ ...form, tamano_ml: e.target.value })}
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

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={enviando}>
          {enviando ? 'Guardando...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
