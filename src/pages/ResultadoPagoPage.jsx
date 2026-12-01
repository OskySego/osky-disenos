import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import styled from 'styled-components';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { usePageMeta } from '../hooks/usePageMeta';

// Traducción orientativa para acompañar el código de estado guardado en Firestore.
const ETIQUETAS_ESTADO = {
  approved: 'Aprobado',
  rejected: 'Rechazado',
  cancelled: 'Cancelado',
  pending: 'Pendiente',
  in_process: 'En proceso',
  checkout_error: 'Error en el checkout',
  sin_confirmar: 'Sin confirmar aún',
};

// Estilos encapsulados para la pantalla de retorno tras pasar por Mercado Pago.
const Vista = styled.section`
  min-height: 70vh;
  padding: clamp(44px, 6vw, 75px) 20px;
  background: radial-gradient(ellipse at top, #351252, #1e0b36);
  color: #f2f0f7;
  text-align: center;

  h1 {
    color: white;
    margin: 6px 0 14px;
    font-size: clamp(1.75rem, 3.8vw, 2.45rem);
  }

  .rp-eyebrow {
    color: #ccff00;
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    margin: 0;
  }

  .rp-card {
    max-width: 680px;
    margin: 0 auto;
    padding: clamp(24px, 4vw, 36px);
    border: 1px solid rgba(177, 99, 255, 0.4);
    border-radius: 20px;
    background: rgba(40, 13, 68, 0.9);
  }

  strong {
    color: #ccff00;
  }

  p {
    color: #c9bed7;
    line-height: 1.65;
  }

  .rp-solicitud {
    font-size: 0.85rem;
    color: rgba(242, 240, 247, 0.72);
    margin-top: 6px;
    overflow-wrap: anywhere;
  }

  .rp-acciones {
    display: flex;
    gap: 16px;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 24px;
  }

  .rp-btn {
    padding: 12px 22px;
    border-radius: 10px;
    font-weight: 700;
    text-decoration: none;
    background: #ccff00;
    color: #1e0b36;
  }

  .rp-link {
    padding: 12px 22px;
    border-radius: 10px;
    border: 1px solid rgba(204, 255, 0, 0.4);
    color: #ccff00;
    text-decoration: none;
  }

  :is(a, button):focus-visible {
    outline: 3px solid #ccff00;
    outline-offset: 3px;
  }
`;

/**
 * Vista de retorno ("/resultado-pago") tras el paso por Mercado Pago.
 * Consulta el estado real en Firestore mediante onSnapshot sin depender
 * únicamente de los parámetros de la URL.
 */
export const ResultadoPagoPage = () => {
  // Actualiza el título de la pestaña y la meta descripción al consultar el estado del pago.
  usePageMeta({
    title: 'Estado del Pago',
    description: 'Consultá el estado verificado de tu pago y accedé a tu historial de solicitudes en Osky Diseños.',
  });

  const [parametros] = useSearchParams();
  // "solicitud" identifica el documento en Firestore; "resultado" viene en la back_url
  // solo como pista visual rápida (nunca como confirmación de cobro).
  const solicitudId = parametros.get('solicitud') || '';
  const resultadoUrl = parametros.get('resultado') || '';
  const { user } = useAuth();
  const { clearCart } = useCart();
  const [estado, setEstado] = useState(null);
  const [error, setError] = useState('');
  const carritoVaciadoRef = useRef(false);

  // Escucha en tiempo real ("onSnapshot") el documento de la solicitud en Firestore
  // para reflejar automáticamente cuando el webhook actualice "estadoPago".
  // Si queda en "Esperando notificación de Mercado Pago" tras pagar, revisar el webhook
  // en Vercel y las reglas de lectura de "solicitudes" para el dueño del documento.
  useEffect(() => {
    if (!user || !/^[a-zA-Z0-9_-]{1,128}$/.test(solicitudId)) return;
    const cancelar = onSnapshot(
      doc(db, 'solicitudes', solicitudId),
      (snap) => {
        if (snap.exists() && snap.data().uid === user.uid) {
          setEstado(snap.data().estadoPago || 'sin_confirmar');
        } else {
          setError('No encontramos un pago vinculado a tu cuenta.');
        }
      },
      (err) => {
        console.error('Error al consultar pago:', err);
        setError('No se pudo consultar el pago.');
      },
    );
    return cancelar;
  }, [user, solicitudId]);

  // Se considera aprobado solo cuando la base de datos confirma "approved"
  // (verificado en servidor vía webhook), no por la query de la URL.
  const aprobado = estado === 'approved';
  const canceladoOFallido = !aprobado && (
    resultadoUrl === 'failure' || ['rejected', 'cancelled', 'checkout_error'].includes(estado)
  );

  // Vacía el carrito automáticamente una sola vez cuando el pago queda confirmado en Firestore.
  useEffect(() => {
    if (!aprobado || carritoVaciadoRef.current) return;
    carritoVaciadoRef.current = true;
    clearCart();
  }, [aprobado, clearCart]);

  const titulo = aprobado
    ? 'Pago confirmado'
    : canceladoOFallido
      ? 'El pago no se completó'
      : 'Estamos verificando tu pago';

  const etiquetaEstado = estado
    ? (ETIQUETAS_ESTADO[estado] ? `${ETIQUETAS_ESTADO[estado]} (${estado})` : estado)
    : 'Esperando notificación de Mercado Pago';

  return (
    <Vista>
      <div className="rp-card">
        <p className="rp-eyebrow">OSKY DISEÑOS · COMPROBANTE Y ESTADO</p>
        <h1>{titulo}</h1>
        {solicitudId && (
          <p className="rp-solicitud">Referencia de solicitud: <strong>{solicitudId}</strong></p>
        )}
        {!user ? (
          <p>Iniciá sesión para consultar tu pago. <Link to="/login">Iniciar sesión</Link></p>
        ) : (
          <>
            <p role="status" aria-live="polite">
              Estado verificado en la base de datos: <strong>{etiquetaEstado}</strong>
            </p>
            {canceladoOFallido && (
              <p>
                No se realizó ningún cobro. Tu selección sigue guardada para que puedas volver a
                intentarlo cuando quieras.
              </p>
            )}
            {error && <p role="alert">{error}</p>}
            {!canceladoOFallido && (
              <p>
                No se confirma un pago únicamente por la URL de retorno. El estado se actualiza tras
                la verificación segura del servidor.
              </p>
            )}
            <div className="rp-acciones">
              {/* Mientras no esté aprobado, permite volver al carrito sin perder los ítems */}
              {!aprobado && <Link to="/carrito" className="rp-btn">Volver al carrito</Link>}
              <Link to="/solicitudes" className="rp-link">Ver mi historial</Link>
            </div>
          </>
        )}
      </div>
    </Vista>
  );
};