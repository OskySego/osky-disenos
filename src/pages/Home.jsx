import PortadaOsky from '../components/PortadaOsky';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import 'bootstrap/dist/css/bootstrap-grid.min.css';
import { TarjetaBeneficio } from '../components/TarjetaBeneficio';
import { OfertasDestacadas } from '../components/OfertasDestacadas';

// Página principal de la ruta "/".
// Header y Footer viven en Layout.jsx para compartirse en todas las vistas.
export const Home = () => (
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
  </>
);