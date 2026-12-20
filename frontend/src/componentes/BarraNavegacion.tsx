import { Link, NavLink } from 'react-router-dom';

export function BarraNavegacion() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Catálogo de Perfumes
        </Link>

        <nav className="nav-menu" aria-label="Menú principal">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            Catálogo
          </NavLink>
          <NavLink
            to="/agregar"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            Añadir perfume
          </NavLink>
          <NavLink
            to="/editar"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            Editar perfume
          </NavLink>
          <NavLink
            to="/eliminar"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            Eliminar perfume
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
