interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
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
