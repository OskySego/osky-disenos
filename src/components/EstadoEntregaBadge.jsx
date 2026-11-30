import styled from 'styled-components';
import Badge from 'react-bootstrap/Badge';
import { FiCheckCircle } from 'react-icons/fi';

// Contenedor aislado con styled-components usando la paleta de Osky Diseños
// sin interferir con las hojas CSS globales ni locales.
const CajaEstado = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(41, 19, 67, 0.9);
  border: 1px solid rgba(204, 255, 0, 0.35);
  color: #f2f0f7;
  font-family: 'Montserrat', system-ui, sans-serif;
  font-size: 0.85rem;
`;

export const EstadoEntregaBadge = ({ texto = 'Catálogo sincronizado' }) => (
  <CajaEstado>
    <FiCheckCircle aria-hidden="true" />
    <span>{texto}</span>
    <Badge bg="dark" text="light">
      SPA
    </Badge>
  </CajaEstado>
);