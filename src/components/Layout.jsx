import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { SeoHead } from './SeoHead';

// Estructura base compartida por las rutas envueltas en este layout.
// Incluye <SeoHead /> para actualizar títulos y metadatos en cada cambio de ruta,
// <Header /> para la navegación superior y <Footer /> con la información y el equipo.
// Si una página no muestra encabezado, pie o metadatos SEO, revisar su configuración en App.jsx.
export const Layout = () => (
  <div className="app-layout">
    <SeoHead />
    <Header />
    {/* tabIndex={-1} permite enfocar programáticamente el contenido principal sin agregarlo
        al orden normal de Tab; el id="contenido-principal" es el destino del skip link del Header.
        <Outlet /> renderiza la vista correspondiente a la ruta activa. */}
    <main id="contenido-principal" tabIndex={-1} className="page-content">
      <Outlet />
    </main>
    <Footer />
  </div>
);