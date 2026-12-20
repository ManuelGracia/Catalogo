interface BarraBusquedaProps {
  value: string;
  onChange: (value: string) => void;
}

export function BarraBusqueda({ value, onChange }: BarraBusquedaProps) {
  return (
    <div className="toolbar">
      <input
        type="search"
        className="search-input"
        placeholder="Buscar por nombre o marca..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
