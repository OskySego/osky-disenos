import { createContext, useContext } from 'react';

// Contexto y hook del carrito. Mantienen estables los imports de los componentes
// sin arrastrar la lógica de localStorage o cálculos de CartProvider.
export const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);