import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';

export const GestionCuponesPage = () => {
  const [cupones, setCupones] = useState([]);
  const [codigo, setCodigo] = useState('');
  const [descuento, setDescuento] = useState('');

  // Reutiliza la misma lectura de la colección "cupones" tras crear o borrar.
  // Si en el carrito no toma un cupón recién creado, revisar que el campo "activo"
  // quede en true y que "codigo" coincida en mayúsculas.
  const cargarCupones = async () => {
    const resp = await getDocs(collection(db, 'cupones'));
    setCupones(resp.docs.map((d) => ({ ...d.data(), id: d.id })));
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
        if (activo) console.error('Error al obtener cupones:', err);
      });

    return () => { activo = false; };
  }, []);

  const handleCrearCupon = async (e) => {
    e.preventDefault();
    // Validación básica de respaldo además de "required" y min/max del input
    if (!codigo.trim() || Number(descuento) <= 0 || Number(descuento) > 100) return;

    // Se guarda "codigo" normalizado en mayúsculas para que la búsqueda exacta en el
    // carrito no falle por minúsculas o espacios accidentales.
    await addDoc(collection(db, 'cupones'), {
      codigo: codigo.trim().toUpperCase(),
      descuento: Number(descuento),
      activo: true
    });

    setCodigo('');
    setDescuento('');
    await cargarCupones();
  };

  // Borra directo el documento por ID en Firestore; si no elimina o da permiso denegado,
  // revisar reglas de seguridad de la colección "cupones" para el rol admin.
  const handleEliminarCupon = async (id) => {
    await deleteDoc(doc(db, 'cupones', id));
    await cargarCupones();
  };

  return (
    <section style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 20px' }}>
      <h1>Gestión de Cupones de Descuento</h1>

      <form onSubmit={handleCrearCupon} className="contact-form" style={{ margin: '25px 0' }}>
        <div className="form-group">
          <label htmlFor="cupon-codigo">Código del cupón</label>
          <input
            id="cupon-codigo"
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="EJ: OSKY15"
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
            required
          />
        </div>

        <button type="submit" className="cta-button main-cta">
          Crear Cupón
        </button>
      </form>

      <div>
        {cupones.map((c) => (
          <div
            key={c.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 15px',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '8px',
              marginBottom: '10px'
            }}
          >
            <span>
              <strong>{c.codigo}</strong> — {c.descuento}% OFF
            </span>
            <button onClick={() => handleEliminarCupon(c.id)} className="btn-delete-item">
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};