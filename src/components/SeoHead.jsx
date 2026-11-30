import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';

// Mapa de metadatos SEO por ruta exacta. Si agregás una ruta nueva y no figura acá,
// cae en el objeto por defecto ("Osky Diseños") sin marcar "privado".
const paginas = {
  '/': {
    titulo: 'Inicio',
    descripcion:
      'Osky Diseños: diseño web, branding e identidad visual para emprendedores y marcas de Argentina.',
  },
  '/productos': {
    titulo: 'Servicios',
    descripcion:
      'Explorá los servicios de diseño web, logotipos, identidad de marca y contenido para redes sociales de Osky Diseños.',
  },
  '/resenas': {
    titulo: 'Reseñas',
    descripcion:
      'Conocé las experiencias y opiniones publicadas por clientes de Osky Diseños.',
  },
  '/contacto': {
    titulo: 'Contacto',
    descripcion:
      'Contactá a Osky Diseños y contanos tu proyecto de diseño web, gráfico o branding.',
  },
  '/carrito': {
    titulo: 'Mi carrito',
    descripcion: 'Revisá los servicios seleccionados.',
    privado: true,
  },
  '/login': {
    titulo: 'Iniciar sesión',
    descripcion: 'Accedé a tu cuenta de Osky Diseños.',
    privado: true,
  },
  '/registro': {
    titulo: 'Crear cuenta',
    descripcion: 'Registrate en Osky Diseños.',
    privado: true,
  },
  '/perfil': {
    titulo: 'Mi perfil',
    descripcion: 'Panel de cuenta de Osky Diseños.',
    privado: true,
  },
  '/gestion': {
    titulo: 'Administración',
    descripcion: 'Panel de gestión de productos.',
    privado: true,
  },
  '/admin/cupones': {
    titulo: 'Gestión de cupones',
    descripcion: 'Administración de descuentos.',
    privado: true,
  },
};

// Actualiza <title>, <meta name="description"> y <meta name="robots"> en cada cambio de ruta.
// Si el título o la meta description no cambian al navegar, revisar que HelmetProvider
// envuelva la app si corresponde y que la ruta coincida exactamente con "paginas".
export const SeoHead = () => {
  const { pathname } = useLocation();

  // Las fichas individuales de servicio (/producto/:id) se detectan por prefijo
  // porque su segmento final varía según el ID del documento en Firestore.
  const datos = pathname.startsWith('/producto/')
    ? {
        titulo: 'Detalle del servicio',
        descripcion:
          'Conocé los detalles de este servicio de Osky Diseños.',
      }
    : paginas[pathname] || {
        titulo: 'Osky Diseños',
        descripcion:
          'Estudio creativo especializado en diseño web y gráfico.',
      };

  const tituloCompleto =
    datos.titulo === 'Osky Diseños'
      ? 'Osky Diseños | Diseño web y gráfico'
      : `${datos.titulo} | Osky Diseños`;

  return (
    <Helmet>
      <title>{tituloCompleto}</title>

      <meta
        name="description"
        content={datos.descripcion}
      />

      {/* Evita que buscadores indexen pantallas de carrito, cuenta o administración */}
      {datos.privado && (
        <meta
          name="robots"
          content="noindex, nofollow"
        />
      )}
    </Helmet>
  );
};