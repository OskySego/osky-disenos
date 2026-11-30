import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Barra de navegación principal: el id "osky-menu-principal" y la clase "open"
// son usados por Header.jsx para el menú móvil y el manejo de foco con teclado.
export const NavBar = ({ isOpen, closeMenu }) => {
  const { user, rol } = useAuth();

  return (
    <nav
      id="osky-menu-principal"
      className={`main-nav ${isOpen ? 'open' : ''}`}
      aria-label="Navegación principal"
    >
      <ul>
        {/* "end" evita que "/" quede marcada como activa cuando estás en otras rutas */}
        <li><NavLink to="/" end onClick={closeMenu}>Inicio</NavLink></li>
        <li><NavLink to="/productos" onClick={closeMenu}>Servicios</NavLink></li>
        <li><NavLink to="/resenas" onClick={closeMenu}>Reseñas</NavLink></li>
        <li><NavLink to="/contacto" onClick={closeMenu}>Contacto</NavLink></li>

        {/* Accesos visibles solo para cuentas con rol "admin" en AuthContext */}
        {rol === 'admin' && (
          <>
            <li>
              <NavLink to="/gestion" onClick={closeMenu} style={{ color: '#ffd700' }}>
                Gestión
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/cupones" onClick={closeMenu} style={{ color: '#ffd700' }}>
                Cupones
              </NavLink>
            </li>
          </>
        )}

        {/* Alterna entre "Mi Perfil" e "Ingresar" según exista un usuario autenticado */}
        {user ? (
          <li><NavLink to="/perfil" onClick={closeMenu}>Mi Perfil</NavLink></li>
        ) : (
          <li><NavLink to="/login" onClick={closeMenu}>Ingresar</NavLink></li>
        )}
      </ul>
    </nav>
  );
};