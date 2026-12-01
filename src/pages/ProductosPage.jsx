import { Link } from 'react-router-dom';
import { ItemListContainer } from '../components/ItemListContainer';
import { usePageMeta } from '../hooks/usePageMeta';

/**
 * Vista de catálogo ("/productos"). Mantiene la cabecera y el pie de Layout.jsx
 * y delega toda la consulta a Firestore, filtros y grilla a ItemListContainer.
 */
export const ProductosPage = () => {
  // Actualiza el título de la pestaña y la meta descripción al ingresar al catálogo.
  usePageMeta({
    title: 'Servicios y Catálogo',
    description: 'Explorá nuestros servicios de diseño web, identidad visual y piezas para redes. Consultá opciones y armá tu pedido.',
  });

  return (
    <div className="catalogo-premium">
      <section className="catalogo-hero" aria-labelledby="catalogo-titulo">
        <div className="catalogo-hero__halo" aria-hidden="true" />
        <div className="catalogo-hero__inner">
          <div className="catalogo-hero__texto">
            <p className="catalogo-hero__etiqueta">
              <span className="catalogo-hero__marca" aria-hidden="true">✦</span>
              OSKY DISEÑOS · ESTUDIO CREATIVO
            </p>

            <h1 id="catalogo-titulo">
              Diseño que impulsa<br />
              <span>tu próxima gran idea.</span>
            </h1>

            <p className="catalogo-hero__descripcion">
              Diseño web, identidad visual y contenido para redes.
              Soluciones pensadas para que tu emprendimiento se destaque,
              comunique mejor y genere confianza.
            </p>

            {/* Enlace ancla interno hacia #catalogo-listado (definido en ItemListContainer)
                y navegación de React Router hacia /contacto */}
            <div className="catalogo-hero__acciones">
              <a className="catalogo-boton catalogo-boton--principal" href="#catalogo-listado">
                Explorar servicios <span aria-hidden="true">↗</span>
              </a>
              <Link className="catalogo-boton catalogo-boton--secundario" to="/contacto">
                Hablemos de tu proyecto
              </Link>
            </div>

            <div className="catalogo-hero__beneficios" aria-label="Nuestro enfoque">
              <span><b aria-hidden="true">✧</b> Diseño personalizado</span>
              <span><b aria-hidden="true">⌁</b> Identidad memorable</span>
              <span><b aria-hidden="true">✦</b> Acompañamiento cercano</span>
            </div>

            {/* Enlaces complementarios para revisar opiniones o continuar hacia el carrito */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 14, fontSize: '0.88rem' }}>
              <Link to="/resenas" style={{ color: '#CCFF00', fontWeight: 700, textDecoration: 'none' }}>
                Ver reseñas de clientes →
              </Link>
              <Link to="/carrito" style={{ color: 'rgba(242, 240, 247, 0.82)', fontWeight: 600, textDecoration: 'none' }}>
                Ir a mi carrito
              </Link>
            </div>
          </div>

          {/* Elemento visual decorativo: alt vacío para que lectores de pantalla no lo lean
              como contenido relevante. Si no carga el .webp, cae en el SVG del logo. */}
          <div className="catalogo-hero__visual" aria-hidden="true">
            <div className="catalogo-hero__aro catalogo-hero__aro--externo" />
            <div className="catalogo-hero__aro catalogo-hero__aro--interno" />
            <img
              className="catalogo-hero__fenix"
              src="/img/osky/fenix-osky.webp"
              alt=""
              loading="eager"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = '/img/Logo_for_Osky_Diseños.svg';
              }}
            />
          </div>
        </div>
      </section>

      <ItemListContainer />
    </div>
  );
};