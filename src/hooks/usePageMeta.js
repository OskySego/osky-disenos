import { useEffect } from 'react';

const TITULO_BASE = 'Osky Diseños';
const DESCRIPCION_BASE =
  'Estudio de diseño y desarrollo web. Creamos sitios modernos, identidad de marca y soluciones digitales a medida.';

/**
 * Actualiza dinámicamente el título de la pestaña (document.title)
 * y la etiqueta <meta name="description"> según la página activa.
 */
export const usePageMeta = ({ title, description } = {}) => {
  useEffect(() => {
    const tituloAnterior = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const descAnterior = metaDesc?.getAttribute('content') ?? DESCRIPCION_BASE;

    // Si la vista pasa un título propio, lo combina con la marca; si no, usa el título general.
    document.title = title ? `${title} · ${TITULO_BASE}` : `${TITULO_BASE} · Desarrollo Web y Branding`;

    if (metaDesc && description) {
      metaDesc.setAttribute('content', description);
    }

    // Al salir de la vista, restaura el título y la descripción previos.
    return () => {
      document.title = tituloAnterior;
      if (metaDesc) {
        metaDesc.setAttribute('content', descAnterior);
      }
    };
  }, [title, description]);
};