import styled from 'styled-components';

// Componente base estilizado con styled-components para tarjetas de beneficio.
// Ocupa el 100 % del ancho y alto disponible de su celda/contenedor padre (grilla o flex)
// para que todas las tarjetas de una misma fila mantengan igual altura.
export const TarjetaBeneficio = styled.article`
  width: 100%;
  height: 100%;

  // Si el usuario tiene activada la preferencia del sistema de reducir movimiento,
  // anula transiciones y evita desplazamientos en :hover. Si se agregan animaciones
  // o transformaciones en la tarjeta, revisar que queden cubiertas o neutralizadas acá.
  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover {
      transform: none;
    }
  }
`;