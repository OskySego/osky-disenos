import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, doc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import styled from 'styled-components';
import { FiClipboard, FiRefreshCw } from 'react-icons/fi';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { usePageMeta } from '../hooks/usePageMeta';

// Estados internos permitidos para el flujo administrativo de una solicitud
// y sus etiquetas visibles en la interfaz.
const ESTADOS = ['iniciada', 'en_revision', 'presupuestada', 'finalizada'];
const ETIQUETAS = {
  iniciada: 'Iniciada',
  en_revision: 'En revisión',
  presupuestada: 'Presupuestada',
  finalizada: 'Finalizada',
};

const dinero = (cantidad) => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
}).format(Number(cantidad) || 0);

// Soporta Timestamps de Firestore (.toDate()); si viene en otro formato o falta, cae en texto neutro.
const fecha = (valor) => valor?.toDate?.()?.toLocaleString('es-AR') || 'Fecha pendiente';

const Vista = styled.section`
  width: 100%;
  min-height: 70vh;
  padding: clamp(35px, 5vw, 72px) 18px;
  color: #f2f0f7;
  background: radial-gradient(ellipse at top, #351252, #1e0b36 60%, #130821);

  h1, h2 { color: #f2f0f7; }

  .os-contenedor { max-width: 1100px; margin: auto; }
  .os-etiqueta { font-size: .76rem; color: #ccff00; font-weight: 800; letter-spacing: .12em; }
  .os-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 14px;
    margin-bottom: 24px;
  }

  .os-filtros {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 18px;
  }

  .os-busqueda {
    flex: 1 1 240px;
    min-width: 200px;
  }

  .os-grilla { display: grid; gap: 14px; }
  .os-card {
    background: linear-gradient(150deg, rgba(58, 20, 94, .9), rgba(25, 9, 45, .96));
    border: 1px solid rgba(177, 99, 255, .38);
    border-radius: 18px;
    padding: 20px;
  }

  .os-fila {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }

  .os-dato { color: #c9bed7; font-size: .86rem; }
  .os-lista { margin: 13px 0; padding-left: 21px; color: #efebf3; }
  .os-status { color: #ccff00; font-weight: 750; }
  .os-boton, .os-select, .os-input {
    border: 1px solid rgba(177, 99, 255, .6);
    border-radius: 10px;
    padding: 10px 14px;
    background: #34154d;
    color: #fff;
    font: inherit;
  }

  .os-boton {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .os-boton:hover { border-color: #ccff00; }
  .os-select { max-width: 100%; }
  .os-total { font-weight: 800; color: #ccff00; }
  .os-nota { color: #c9bed7; font-size: .82rem; margin-top: 10px; }
  .os-aviso {
    padding: 11px 15px;
    border-radius: 12px;
    margin-bottom: 16px;
    background: rgba(204, 255, 0, .1);
    border: 1px solid rgba(204, 255, 0, .35);
    color: #ecffbd;
    font-weight: 600;
  }

  :is(a, button, select, input):focus-visible {
    outline: 3px solid #ccff00;
    outline-offset: 2px;
  }

  a { color: #ccff00; }

  @media(max-width: 600px) { .os-card { padding: 15px; } }
`;

/**
 * Vista de solicitudes y presupuestos ("/solicitudes"): muestra el historial
 * del usuario autenticado o todas las solicitudes si el rol es "admin".
 */
export const SolicitudesPage = () => {
  const { user, rol } = useAuth();
  const admin = rol === 'admin';
  const uid = user?.uid;

  usePageMeta({
    title: admin ? 'Solicitudes Recibidas · Admin' : 'Mis Solicitudes',
    description: 'Consultá el estado de tus presupuestos, pedidos y pagos registrados en Osky Diseños.',
  });

  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [actualizando, setActualizando] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  // Si es admin trae toda la colección "solicitudes"; si es cliente, filtra por su "uid".
  // Se ordena en memoria por "creadoEn" descendente para no depender de un índice compuesto
  // en Firestore. Si falla, revisar reglas de Firestore según el rol del usuario.
  const cargar = useCallback(async () => {
    if (!uid) return;
    setCargando(true);
    setError('');
    setAviso('');
    try {
      const referencia = collection(db, 'solicitudes');
      const consulta = admin ? referencia : query(referencia, where('uid', '==', uid));
      const respuesta = await getDocs(consulta);
      const listado = respuesta.docs.map((d) => ({ id: d.id, ...d.data() }));
      listado.sort((a, b) => (b.creadoEn?.toMillis?.() || 0) - (a.creadoEn?.toMillis?.() || 0));
      setSolicitudes(listado);
    } catch (err) {
      console.error('Error al cargar solicitudes:', err);
      setError('No pudimos consultar las solicitudes. Revisá los permisos de Firestore.');
    } finally {
      setCargando(false);
    }
  }, [uid, admin]);

  // Carga inicial con bandera "activo" para no actualizar estado en un componente desmontado.
  useEffect(() => {
    if (!uid) return undefined;
    let activo = true;

    const referencia = collection(db, 'solicitudes');
    const consulta = admin ? referencia : query(referencia, where('uid', '==', uid));
    getDocs(consulta)
      .then((respuesta) => {
        if (!activo) return;
        const listado = respuesta.docs.map((d) => ({ id: d.id, ...d.data() }));
        listado.sort((a, b) => (b.creadoEn?.toMillis?.() || 0) - (a.creadoEn?.toMillis?.() || 0));
        setSolicitudes(listado);
      })
      .catch((err) => {
        if (!activo) return;
        console.error('Error al cargar solicitudes:', err);
        setError('No pudimos consultar las solicitudes. Revisá los permisos de Firestore.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => { activo = false; };
  }, [uid, admin]);

  const solicitudesFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLocaleLowerCase('es-AR');
    return solicitudes.filter((s) => {
      const estadoActual = s.estadoGestion || 'iniciada';
      const coincideEstado = filtroEstado === 'todos' || estadoActual === filtroEstado;
      if (!coincideEstado) return false;
      if (!texto) return true;

      const nombresItems = (Array.isArray(s.items) ? s.items : [])
        .map((item) => item?.nombre || '')
        .join(' ');
      const contenido = `${s.id} ${s.tipo || ''} ${estadoActual} ${nombresItems}`
        .toLocaleLowerCase('es-AR');
      return contenido.includes(texto);
    });
  }, [solicitudes, filtroEstado, busqueda]);

  // Solo permite modificar "estadoGestion" desde cuentas admin; el estado de pago
  // ("estadoPago") queda reservado para la verificación desde servidor/webhook de MP.
  const cambiarEstado = async (solicitud, nuevoEstado) => {
    if (!admin || actualizando || !ESTADOS.includes(nuevoEstado)) return;
    setActualizando(solicitud.id);
    setError('');
    setAviso('');
    try {
      await updateDoc(doc(db, 'solicitudes', solicitud.id), {
        estadoGestion: nuevoEstado,
        actualizadoEn: serverTimestamp(),
      });
      setSolicitudes((actuales) => actuales.map((s) => (
        s.id === solicitud.id ? { ...s, estadoGestion: nuevoEstado } : s
      )));
      setAviso(`Estado actualizado a «${ETIQUETAS[nuevoEstado]}» para Ref. ${solicitud.id.slice(0, 9)}.`);
    } catch (err) {
      console.error('Error al cambiar estado:', err);
      setError('No se pudo actualizar el estado de gestión.');
    } finally {
      setActualizando('');
    }
  };

  return (
    <Vista>
      <div className="os-contenedor">
        <div className="os-header">
          <div>
            <span className="os-etiqueta">OSKY DISEÑOS · GESTIÓN</span>
            <h1>{admin ? 'Solicitudes recibidas' : 'Mis solicitudes'}</h1>
            <p>Historial de presupuestos y pagos registrados.</p>
          </div>
          <button type="button" className="os-boton" onClick={cargar} disabled={cargando}>
            <FiRefreshCw /> Actualizar
          </button>
        </div>

        {!cargando && solicitudes.length > 0 && (
          <div className="os-filtros" aria-label="Filtrar solicitudes">
            <input
              type="search"
              className="os-input os-busqueda"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por servicio, referencia o tipo..."
              aria-label="Buscar solicitudes"
            />
            <select
              className="os-select"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              aria-label="Filtrar por estado de gestión"
            >
              <option value="todos">Todos los estados ({solicitudes.length})</option>
              {ESTADOS.map((estado) => (
                <option key={estado} value={estado}>{ETIQUETAS[estado]}</option>
              ))}
            </select>
          </div>
        )}

        {aviso && <p className="os-aviso" role="status">{aviso}</p>}
        {cargando && <p role="status">Cargando solicitudes…</p>}
        {error && <p role="alert" style={{ color: '#ffb4bd' }}>{error}</p>}
        {!cargando && !error && solicitudes.length === 0 && (
          <div className="os-card">
            <FiClipboard /> Todavía no hay solicitudes. <Link to="/productos">Explorar servicios</Link>.
          </div>
        )}
        {!cargando && !error && solicitudes.length > 0 && solicitudesFiltradas.length === 0 && (
          <div className="os-card">
            No encontramos solicitudes que coincidan con el filtro aplicado.
          </div>
        )}

        {!cargando && (
          <div className="os-grilla">
            {solicitudesFiltradas.map((s) => (
              <article key={s.id} className="os-card">
                <div className="os-fila">
                  <div>
                    <strong>{s.tipo === 'pago' ? 'Pago en Mercado Pago' : 'Solicitud de presupuesto'}</strong>
                    <div className="os-dato">{fecha(s.creadoEn)} · Ref. {s.id.slice(0, 9)}</div>
                  </div>
                  <span className="os-status">{ETIQUETAS[s.estadoGestion] || 'Registrada'}</span>
                </div>
                <ul className="os-lista">
                  {(Array.isArray(s.items) ? s.items : []).map((item, i) => (
                    <li key={`${item.productoId || i}-${i}`}>
                      {item.nombre || 'Servicio'} × {item.cantidad}
                    </li>
                  ))}
                </ul>
                <div className="os-fila">
                  {/* Los pedidos iniciados con MP guardan "totalCalculado" en el servidor;
                      las solicitudes/presupuestos usan "totalEstimado". */}
                  <span>
                    Importe {s.tipo === 'pago' ? 'calculado por el servidor' : 'estimado'}:{' '}
                    <strong className="os-total">
                      {dinero(s.tipo === 'pago' ? s.totalCalculado : s.totalEstimado)}
                    </strong>
                  </span>
                  {s.tipo === 'pago' && (
                    <span className="os-dato">Pago: {s.estadoPago || 'Sin confirmar'}</span>
                  )}
                </div>
                {admin && (
                  <div style={{ marginTop: 15 }}>
                    <label htmlFor={`estado-${s.id}`} className="os-dato">Estado de gestión: </label>{' '}
                    <select
                      className="os-select"
                      id={`estado-${s.id}`}
                      value={s.estadoGestion || 'iniciada'}
                      disabled={Boolean(actualizando)}
                      onChange={(e) => cambiarEstado(s, e.target.value)}
                    >
                      {ESTADOS.map((estado) => (
                        <option key={estado} value={estado}>{ETIQUETAS[estado]}</option>
                      ))}
                    </select>
                  </div>
                )}
                <p className="os-nota">
                  {s.tipo === 'pago'
                    ? 'El estado del pago solo se confirma por Mercado Pago.'
                    : 'El importe es orientativo. Guardar una solicitud no confirma envío de WhatsApp, aceptación ni pago.'}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </Vista>
  );
};