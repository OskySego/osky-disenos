const LIMITE_BASE64_CHARS = 350000;

// Normaliza rutas locales (ej. "public\img\perfiles\valeria.jpg" -> "/img/perfiles/valeria.jpg")
// y valida URLs http/https o data URLs de imagen.
export const limpiarUrlFoto = (valor, { permitirDataImage = false } = {}) => {
  const crudo = String(valor ?? '').trim();
  if (!crudo) return '';

  if (permitirDataImage && crudo.startsWith('data:image/')) {
    return crudo.length <= LIMITE_BASE64_CHARS ? crudo : '';
  }

  const normalizada = crudo
    .replace(/\\/g, '/')
    .replace(/^\.?\/?public(?=\/)/i, '');

  if (normalizada.startsWith('/')) {
    return normalizada;
  }

  try {
    const parsed = new URL(normalizada);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? normalizada : '';
  } catch {
    return '';
  }
};

// Devuelve hasta 2 iniciales a partir de un nombre para el respaldo visual sin foto.
export const obtenerIniciales = (nombre, respaldo = 'OD') => {
  const partes = String(nombre ?? '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return respaldo;
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
};