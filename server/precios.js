// Funciones puras compartidas por los endpoints del servidor. No importar en React.
// Si se importa desde el código de cliente (React/Vite), se expone lógica de precios/validación
// del servidor y podría quedar acoplada a rutas backend; mantener su uso en APIs/endpoints.

// Valida que un valor sea un entero seguro >= 0 (acepta números o strings numéricos válidos);
// devuelve null si viene vacío, nulo, decimal, negativo o no numérico.
export function enteroNoNegativo(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero >= 0 ? numero : null;
}

// Calcula el precio regular, el precio de oferta vigente y los cupos promocionales de un producto
// para una "cantidad" pedida. Lanza errores con propiedad ".http" para que el endpoint responda
// con el estado adecuado (400 cantidad inválida, 409 falta de stock/cupos, 422 precio inválido).
export function cotizarProducto(producto, cantidad) {
  const regular = Number(producto.precio);
  if (!Number.isSafeInteger(regular) || regular <= 0) {
    throw Object.assign(new Error('El producto no tiene un precio válido.'), { http: 422 });
  }
  if (!Number.isSafeInteger(cantidad) || cantidad < 1 || cantidad > 100) {
    throw Object.assign(new Error('La cantidad solicitada no es válida.'), { http: 400 });
  }

  // Stock general: si está definido y es inválido lanza 409; si tiene límite numérico y
  // "cantidad" lo supera, bloquea el pedido. Si producto.stock es null/undefined/'', no aplica tope.
  const stockGeneral = enteroNoNegativo(producto.stock);
  if (producto.stock != null && producto.stock !== '' && stockGeneral === null) {
    throw Object.assign(new Error('El stock general no es válido.'), { http: 409 });
  }
  if (stockGeneral !== null && cantidad > stockGeneral) {
    throw Object.assign(new Error('No hay suficientes cupos generales para este servicio.'), { http: 409 });
  }

  // La promoción solo se considera activa si ofertaActiva es exactamente true, el descuento
  // es un entero entre 1 y 90 y hay cupos promocionales (> 0) configurados.
  const d = Number(producto.descuentoOferta);
  const stockPromo = enteroNoNegativo(producto.stockOferta);
  const porcentaje = producto.ofertaActiva === true
    && Number.isSafeInteger(d) && d >= 1 && d <= 90
    && stockPromo !== null && stockPromo > 0 ? d : 0;

  // Nunca cobrar a precio normal un carrito que supera los cupos de una
  // promoción activa. El cliente debe corregir las cantidades.
  if (porcentaje && cantidad > stockPromo) {
    throw Object.assign(new Error('Los cupos promocionales disponibles no alcanzan para esta cantidad.'), { http: 409 });
  }

  // Redondea al entero más cercano y garantiza al menos $1 si hay oferta vigente.
  const precioOferta = porcentaje
    ? Math.max(1, Math.round(regular * (100 - porcentaje) / 100))
    : regular;
  return { regular, precioOferta, porcentaje, stockPromo };
}

// Aplica un porcentaje de cupón a un precio unitario ya determinado y verifica que
// el resultado sea un entero seguro >= 1 (evita importes en 0 o negativos tras descuentos altos).
export function aplicarCuponPorUnidad(precio, porcentaje) {
  const valor = Math.round(precio * (100 - porcentaje) / 100);
  if (!Number.isSafeInteger(valor) || valor < 1) {
    throw Object.assign(new Error('El descuento deja un importe no cobrable. Solicitá un presupuesto.'), { http: 422 });
  }
  return valor;
}