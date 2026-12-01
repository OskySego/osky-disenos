import PortadaOsky from '../components/PortadaOsky';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap-grid.min.css';
import { TarjetaBeneficio } from '../components/TarjetaBeneficio';
import { OfertasDestacadas } from '../components/OfertasDestacadas';
import { usePageMeta } from '../hooks/usePageMeta';

/**
 * Página principal de la ruta "/".
 * Header y Footer viven en Layout.jsx para compartirse en todas las vistas.
 */
export const Home = () => {
  // Actualiza el título de la pestaña y la meta descripción en la portada.
  usePageMeta({
    title: 'Inicio',
    description: 'Diseño web, identidad visual y piezas digitales a medida para marcas y proyectos. Conocé nuestros servicios y promociones.',
  });

  return (
    <>
      {/* Hero / presentación inicial de la marca */}
      <PortadaOsky />

      {/* Sección dinámica de promos/ofertas: si no aparece en la home, revisar
          la consulta o el estado activo de ofertas dentro de OfertasDestacadas */}
      <OfertasDestacadas />

      {/* Sección de beneficios: usa la grilla de React-Bootstrap para distribuir
          1 columna en móvil (xs=12), 2 en tablet (md=6) y 3 en escritorio (lg=4).
          Se importa solo bootstrap-grid.min.css (y no el CSS completo de Bootstrap)
          para evitar que pise estilos propios de la app. */}
      <section className="why-us-section" aria-labelledby="por-que-osky">
        <h2 className="why-us-title" id="por-que-osky">
          ¿Por qué elegir Osky Diseños?
        </h2>
        <Container fluid style={{ maxWidth: '1200px', paddingInline: '12px' }}>
          <Row className="g-4" style={{ justifyContent: 'center' }}>
            {/* Las clases "box-card ..." controlan la paleta/acento visual de cada tarjeta */}
            <Col xs={12} md={6} lg={4} style={{ display: 'flex', justifyContent: 'center' }}>
              <TarjetaBeneficio className="box-card violet">
                <h3>Diseños personalizados</h3>
                <p>Una identidad que representa tu proyecto, en lugar de depender de soluciones genéricas.</p>
              </TarjetaBeneficio>
            </Col>
            <Col xs={12} md={6} lg={4} style={{ display: 'flex', justifyContent: 'center' }}>
              <TarjetaBeneficio className="box-card green">
                <h3>Una propuesta clara</h3>
                <p>Desde una pieza para redes hasta una página web: elegí lo que necesita tu emprendimiento.</p>
              </TarjetaBeneficio>
            </Col>
            <Col xs={12} md={6} lg={4} style={{ display: 'flex', justifyContent: 'center' }}>
              <TarjetaBeneficio className="box-card gold">
                <h3>Acompañamiento</h3>
                <p>Conversamos sobre tus objetivos para crear una solución alineada con tu marca.</p>
              </TarjetaBeneficio>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Bloque de cierre comercial para guiar al visitante hacia servicios o consulta */}
      <section
        aria-labelledby="cta-final-home"
        style={{
          padding: 'clamp(24px, 4vw, 44px) 20px clamp(56px, 7vw, 88px)',
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: '0 auto',
            padding: 'clamp(28px, 4vw, 44px)',
            borderRadius: 24,
            background: 'linear-gradient(130deg, rgba(57, 23, 89, 0.88), rgba(26, 10, 46, 0.96))',
            border: '1px solid rgba(177, 99, 255, 0.38)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div style={{ flex: '1 1 420px', minWidth: 0 }}>
            <p
              style={{
                color: '#CCFF00',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.16em',
                margin: '0 0 8px',
                textTransform: 'uppercase',
              }}
            >
              PRÓXIMO PASO
            </p>
            <h2
              id="cta-final-home"
              style={{
                color: '#F2F0F7',
                fontSize: 'clamp(1.45rem, 3vw, 2.2rem)',
                lineHeight: 1.2,
                margin: '0 0 10px',
              }}
            >
              ¿Listo para darle forma a tu proyecto?
            </h2>
            <p style={{ color: 'rgba(242, 240, 247, 0.78)', lineHeight: 1.65, margin: 0, maxWidth: 560 }}>
              Explorá los servicios disponibles o enviá tu consulta para recibir una propuesta adaptada a tu marca.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link className="cta-button main-cta" to="/productos" style={{ textDecoration: 'none' }}>
              Ver servicios
            </Link>
            <Link className="cta-button secondary-cta" to="/contacto" style={{ textDecoration: 'none' }}>
              Solicitar presupuesto
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};