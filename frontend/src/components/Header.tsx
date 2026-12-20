interface HeaderProps {
  total: number;
  inStockCount: number;
  onCreate: () => void;
}

export function Header({ total, inStockCount, onCreate }: HeaderProps) {
  return (
    <header className="hero">
      <div>
        <p className="eyebrow">Colección de perfumería</p>
        <h1>Catálogo de Perfumes</h1>
        <p className="stats">
          {total} fragancias · {inStockCount} disponibles
        </p>
      </div>

      <button type="button" className="btn-primary" onClick={onCreate}>
        + Nuevo perfume
      </button>
    </header>
  );
}
