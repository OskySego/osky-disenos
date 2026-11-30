import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

// Acceso directo al carrito ("/carrito") pensado para ir en la barra de navegación.
// Si el contador no actualiza al agregar servicios, revisar que este componente
// esté dentro de CartProvider y que CartContext devuelva "totalItems".
export const CartWidget = () => {
  const { totalItems } = useContext(CartContext);

  // Sanea el valor por si llega undefined, null o un número negativo/NaN,
  // evitando mostrar "NaN" o números inválidos en el badge.
  const cantidad = Number.isFinite(Number(totalItems)) ? Math.max(0, Number(totalItems)) : 0;

  // Texto descriptivo dinámico tanto para lectores de pantalla (aria-label)
  // como para el tooltip nativo al pasar el mouse (title).
  const descripcion = cantidad === 0
    ? 'Ver el carrito de compras, vacío'
    : `Ver el carrito de compras, ${cantidad} ${cantidad === 1 ? 'servicio seleccionado' : 'servicios seleccionados'}`;

  return (
    <Link to="/carrito" className="cart-widget" aria-label={descripcion} title={descripcion}>
      {/* Ícono decorativo oculto para lectores de pantalla porque el enlace ya explica
          su propósito y cantidad en aria-label */}
      <span className="cart-icon" aria-hidden="true">🛒</span>
      {/* Badge oculto a lectores de pantalla para no duplicar la lectura de la cantidad */}
      {cantidad > 0 && (
        <span className="cart-count" aria-hidden="true">{cantidad}</span>
      )}
    </Link>
  );
};