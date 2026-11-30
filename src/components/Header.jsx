import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NavBar } from './NavBar';
import { CartWidget } from './CartWidget';
import { CartContext } from '../context/CartContext';
import '../css/HeaderPremium.css';

// Encabezado principal del sitio: incluye logo, navegación, acceso a pantalla completa,
// widget del carrito y notificaciones toast globales del carrito.
export const Header = () => {
  const { mensajeToast } = useContext(CartContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const botonMenuRef = useRef(null);

  const cerrarMenu = () => setMenuOpen(false);

  // Sincroniza el estado "isFullscreen" si el usuario entra o sale de pantalla completa
  // con la tecla F11 / Esc del navegador y no solo desde el botón.
  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  // Mantener el menú móvil accesible: foco inicial, Escape y bloqueo de fondo.
  useEffect(() => {
    if (!menuOpen) return undefined;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Si el menú se abre sin enlaces focuseables o el id "#osky-menu-principal" no coincide
    // con el contenedor de NavBar, el foco inicial o el atrapado de Tab no encontrarán los links.
    const primerEnlace = document.querySelector('#osky-menu-principal a');
    primerEnlace?.focus();

    const manejarTeclado = (evento) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        setMenuOpen(false);
        botonMenuRef.current?.focus();
        return;
      }

      if (evento.key !== 'Tab') return;

      const menu = document.getElementById('osky-menu-principal');
      const enlaces = Array.from(menu?.querySelectorAll('a[href]') ?? []);
      const primero = enlaces[0];
      const ultimo = enlaces[enlaces.length - 1];
      const boton = botonMenuRef.current;
      if (!primero || !ultimo || !boton) return;

      const activo = document.activeElement;
      // El menú funciona como panel modal: solo los enlaces y el botón de cierre
      // participan del recorrido con Tab, evitando ir al contenido de fondo.
      if (evento.shiftKey) {
        if (activo === primero) {
          evento.preventDefault();
          boton.focus();
        } else if (activo === boton || !menu.contains(activo)) {
          evento.preventDefault();
          ultimo.focus();
        }
      } else if (activo === ultimo) {
        evento.preventDefault();
        boton.focus();
      } else if (activo === boton || !menu.contains(activo)) {
        evento.preventDefault();
        primero.focus();
      }
    };

    document.addEventListener('keydown', manejarTeclado);
    return () => {
      document.removeEventListener('keydown', manejarTeclado);
      document.body.style.overflow = overflowAnterior;
    };
  }, [menuOpen]);

  // Al volver al tamaño de escritorio (>= 1161px), libera el menú y restaura el scroll del fondo.
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1161px)');
    const alCambiarTamano = (evento) => {
      if (evento.matches) setMenuOpen(false);
    };
    media.addEventListener('change', alCambiarTamano);
    return () => media.removeEventListener('change', alCambiarTamano);
  }, []);

  // Alterna pantalla completa en el elemento raíz; puede fallar si el navegador
  // o un iframe restringe la Fullscreen API por permisos.
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.error('No se pudo cambiar a pantalla completa:', error);
    }
  };

  return (
    <header className="main-header osky-premium-header">
      <a className="osky-skip-link" href="#contenido-principal">
        Saltar al contenido principal
      </a>
      <div className="osky-header-inner">
        {/* alt="" en la imagen porque el enlace ya tiene aria-label descriptivo y wordmark */}
        <Link
          to="/"
          className="header-logo-container"
          onClick={cerrarMenu}
          aria-label="Osky Diseños — ir al inicio"
        >
          <img
            src="/img/osky/fenix-osky.webp"
            alt=""
            className="header-logo"
            width="54"
            height="54"
          />
          <span className="osky-header-wordmark" aria-hidden="true">
            <strong>OSKY</strong><small>DISEÑOS</small>
          </span>
        </Link>

        {/* Backdrop clickeable para cerrar el menú al tocar fuera; tabIndex={-1} para
            que no interrumpa la navegación por teclado */}
        {menuOpen && (
          <button
            className="osky-menu-backdrop"
            type="button"
            aria-label="Cerrar menú de navegación"
            onClick={() => {
              cerrarMenu();
              botonMenuRef.current?.focus();
            }}
            tabIndex={-1}
          />
        )}

        <NavBar isOpen={menuOpen} closeMenu={cerrarMenu} />

        <div className="header-actions">
          <button
            type="button"
            className="btn-fullscreen"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Ver en pantalla completa'}
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            <span aria-hidden="true">{isFullscreen ? '🗗' : '⛶'}</span>
          </button>
          <CartWidget />
        </div>

        <button
          ref={botonMenuRef}
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          aria-expanded={menuOpen}
          aria-controls="osky-menu-principal"
          onClick={() => setMenuOpen((abierto) => !abierto)}
        >
          <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
        </button>
      </div>

      {/* Aviso visual de feedback al agregar/limitar ítems en el carrito */}
      {mensajeToast && (
        <div className="toast-notification" role="status" aria-live="polite">
          <span>{mensajeToast}</span>
        </div>
      )}
    </header>
  );
};
