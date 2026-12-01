// src/pages/NotFoundPage.jsx
import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';

/**
 * Vista 404 personalizada: se muestra cuando el usuario accede a una ruta
 * no registrada en App.jsx, ofreciendo navegación rápida de regreso.
 */
export const NotFoundPage = () => {
  // Define el título de la pestaña y la meta descripción para esta pantalla.
  usePageMeta({
    title: 'Página no encontrada (404)',
    description: 'La ruta solicitada no existe. Volvé al inicio o explorá los servicios de Osky Diseños.',
  });

  return (
    <main
      style={{
        minHeight: '65vh',
        display: 'grid',
        placeItems: 'center',
        padding: 'clamp(48px, 7vw, 88px) 20px',
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(138, 43, 226, 0.25), transparent 55%), #1e0b36',
        color: '#f2f0f7',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: 560, width: '100%' }}>
        <p
          style={{
            color: '#ccff00',
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: '0.18em',
            margin: '0 0 12px',
          }}
        >
          ERROR 404 · RUTA NO ENCONTRADA
        </p>

        <h1
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.4rem)',
            lineHeight: 1.15,
            margin: '0 0 14px',
            fontWeight: 800,
          }}
        >
          Esta página <span style={{ color: '#ccff00' }}>no existe.</span>
        </h1>

        <p
          style={{
            color: 'rgba(242, 240, 247, 0.78)',
            lineHeight: 1.7,
            margin: '0 auto 26px',
            maxWidth: 460,
          }}
        >
          El enlace puede haber cambiado o estar mal escrito. Volvé a la portada o explorá
          nuestros servicios disponibles.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          <Link className="cta-button main-cta" to="/" style={{ textDecoration: 'none' }}>
            Volver al inicio
          </Link>
          <Link className="cta-button secondary-cta" to="/productos" style={{ textDecoration: 'none' }}>
            Ver servicios
          </Link>
        </div>
      </div>
    </main>
  );
};