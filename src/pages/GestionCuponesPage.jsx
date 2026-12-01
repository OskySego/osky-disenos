import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { usePageMeta } from '../hooks/usePageMeta';

/**
 * Panel de administración de cupones ("/admin/cupones"): permite crear,
 * buscar y eliminar códigos de descuento almacenados en Firestore.
 */
export const GestionCuponesPage = () => {
  // Actualiza el título de la pestaña y la meta descripción en la gestión de cupones.
  usePageMeta({
    title: 'Gestión de Cupones · Admin',
    description: 'Creá, consultá y eliminá cupones de descuento activos para el carrito de Osky Diseños.',
  });

  const [cupones, setCupones] = useState([]);
  const [codigo, setCodigo] = useState('');
  const [descuento, setDescuento] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [creando, setCreando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);
  const [aviso, setAviso] = useState(null);

  // Reutiliza la misma lectura de la colección "cupones" tras crear o borrar.
  // Si en el carrito no toma un cupón recién creado, revisar que el campo "activo"
  // quede en true y que "codigo" coincida en mayúsculas.
  const cargarCupones = async () => {
    setCargando(true);
    try {
      const resp = await getDocs(collection(db, 'cupones'));
      setCupones(resp.docs.map((d) => ({ ...d.data(), id: d.id })));
    } catch (err) {
      console.error('Error al obtener cupones:', err);
      setAviso({
        tipo: 'error',
        texto: 'No pudimos cargar los cupones. Revisá tu conexión y los permisos de administrador.',
      });
    } finally {
      setCargando(false);
    }
  };

  // Carga inicial con bandera "activo" para no llamar setState si el usuario
  // cambia de ruta antes de que termine la promesa de Firestore.
  useEffect(() => {
    let activo = true;
    getDocs(collection(db, 'cupones'))
      .then((resp) => {
        if (activo) {
          setCupones(resp.docs.map((d) => ({ ...d.data(), id: d.id })));
        }
      })
      .catch((err) => {
        // Si falla acá, revisar reglas de Firestore (solo admin debería leer/escribir)
        // o problemas de red/configuración en firebase/config.js.
        if (activo) {
          console.error('Error al obtener cupones:', err);
          setAviso({
            tipo: 'error',
            texto: 'No pudimos cargar los cupones. Revisá tu conexión y los permisos de administrador.',
          });
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => { activo = false; };
  }, []);

  const cuponesFiltrados = useMemo(() => {
    const filtro = busqueda.trim().toLocaleLowerCase('es-AR');
    if (!filtro) return cupones;
    return cupones.filter((c) => {
      const texto = `${c.codigo || ''} ${c.descuento ?? ''}`.toLocaleLowerCase('es-AR');
      return texto.includes(filtro);
    });
  }, [cupones, busqueda]);

  const handleCrearCupon = async (e) => {
    e.preventDefault();
    if (creando) return;

    const codigoLimpio = codigo.trim().toUpperCase();
    const porcentaje = Number(descuento);

    // Validación básica de respaldo además de "required" y min/max del input
    if (!codigoLimpio || !Number.isFinite(porcentaje) || porcentaje <= 0 || porcentaje > 100) {
      setAviso({
        tipo: 'error',
        texto: 'Ingresá un código válido y un porcentaje entre 1 y 100.',
      });
      return;
    }

    setCreando(true);
    setAviso(null);
    try {
      // Se guarda "codigo" normalizado en mayúsculas para que la búsqueda exacta en el
      // carrito no falle por minúsculas o espacios accidentales.
      await addDoc(collection(db, 'cupones'), {
        codigo: codigoLimpio,
        descuento: porcentaje,
        activo: true,
      });

      setCodigo('');
      setDescuento('');
      await cargarCupones();
      setAviso({
        tipo: 'exito',
        texto: `Cupón ${codigoLimpio} (${porcentaje}% OFF) creado y activado.`,
      });
    } catch (err) {
      console.error('Error al crear cupón:', err);
      setAviso({
        tipo: 'error',
        texto: 'No se pudo crear el cupón. Verificá los permisos de Firestore e intentá nuevamente.',
      });
    } finally {
      setCreando(false);
    }
  };

  // Borra directo el documento por ID en Firestore; si no elimina o da permiso denegado,
  // revisar reglas de seguridad de la colección "cupones" para el rol admin.
  const handleEliminarCupon = async (id, codigoCupon) => {
    if (!id || eliminandoId) return;
    setEliminandoId(id);
    setAviso(null);
    try {
      await deleteDoc(doc(db, 'cupones', id));
      setCupones((actuales) => actuales.filter((item) => item.id !== id));
      setAviso({
        tipo: 'exito',
        texto: `Cupón ${codigoCupon || ''} eliminado.`,
      });
    } catch (err) {
      console.error('Error al eliminar cupón:', err);
      setAviso({
        tipo: 'error',
        texto: 'No se pudo eliminar el cupón. Intentá nuevamente.',
      });
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 20px' }}>
      <p
        style={{
          color: '#CCFF00',
          fontSize: '0.75rem',
          fontWeight: 800,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          marginBottom: 6,
        }}
      >
        OSKY DISEÑOS · ADMINISTRACIÓN
      </p>
      <h1>Gestión de Cupones de Descuento</h1>
      <p style={{ color: 'rgba(242, 240, 247, 0.78)', marginTop: 6 }}>
        Creá códigos promocionales y revisá los descuentos disponibles ({cupones.length}{' '}
        {cupones.length === 1 ? 'registrado' : 'registrados'}).
      </p>

      {aviso && (
        <div
          role={aviso.tipo === 'error' ? 'alert' : 'status'}
          style={{
            marginTop: 18,
            padding: '12px 16px',
            borderRadius: 10,
            fontWeight: 600,
            background: aviso.tipo === 'error' ? 'rgba(255, 100, 110, 0.12)' : 'rgba(204, 255, 0, 0.1)',
            color: aviso.tipo === 'error' ? '#FFB4B4' : '#E8FBBB',
            border: `1px solid ${aviso.tipo === 'error' ? 'rgba(255, 100, 110, 0.45)' : 'rgba(204, 255, 0, 0.35)'}`,
          }}
        >
          {aviso.texto}
        </div>
      )}

      <form onSubmit={handleCrearCupon} className="contact-form" style={{ margin: '25px 0' }} aria-busy={creando}>
        <div className="form-group">
          <label htmlFor="cupon-codigo">Código del cupón</label>
          <input
            id="cupon-codigo"
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="EJ: OSKY15"
            maxLength={30}
            disabled={creando}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="cupon-desc">Porcentaje de descuento (%)</label>
          <input
            id="cupon-desc"
            type="number"
            min="1"
            max="100"
            value={descuento}
            onChange={(e) => setDescuento(e.target.value)}
            placeholder="15"
            disabled={creando}
            required
          />
        </div>

        <button type="submit" className="cta-button main-cta" disabled={creando}>
          {creando ? 'Creando cupón...' : 'Crear Cupón'}
        </button>
      </form>

      {cupones.length > 0 && (
        <div className="form-group" style={{ marginBottom: 16 }}>
          <label htmlFor="buscar-cupon">Buscar cupón</label>
          <input
            id="buscar-cupon"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Filtrar por código o porcentaje..."
          />
        </div>
      )}

      <div>
        {cargando ? (
          <p role="status" aria-live="polite" style={{ color: 'rgba(242, 240, 247, 0.75)' }}>
            Cargando cupones...
          </p>
        ) : cuponesFiltrados.length === 0 ? (
          <p style={{ color: 'rgba(242, 240, 247, 0.75)' }}>
            {cupones.length === 0
              ? 'Todavía no creaste cupones de descuento.'
              : 'No hay cupones que coincidan con la búsqueda.'}
          </p>
        ) : (
          cuponesFiltrados.map((c) => (
            <div
              key={c.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: '12px 15px',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '8px',
                marginBottom: '10px',
              }}
            >
              <span>
                <strong>{c.codigo}</strong> — {c.descuento}% OFF
              </span>
              <button
                type="button"
                onClick={() => handleEliminarCupon(c.id, c.codigo)}
                className="btn-delete-item"
                disabled={eliminandoId === c.id}
              >
                {eliminandoId === c.id ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
};