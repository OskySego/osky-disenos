import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { limpiarUrlFoto, obtenerIniciales } from '../utils/formatters';
import { usePageMeta } from '../hooks/usePageMeta';

// Paleta centralizada de la vista: impacta en tarjetas, bordes, promedio y controles.
const COLOR = {
  fondo: '#1E0B36',
  superficie: '#291343',
  violeta: '#8A2BE2',
  lima: '#CCFF00',
  terracota: '#D97757',
  texto: '#F2F0F7',
  secundario: 'rgba(242, 240, 247, 0.77)',
  borde: 'rgba(138, 43, 226, 0.38)',
};

// Formatea Timestamps de Firestore (.toDate()) o fechas estándar en mes y año.
const formatearFecha = (fecha) => {
  if (!fecha) return null;
  const valor = typeof fecha?.toDate === 'function' ? fecha.toDate() : new Date(fecha);
  if (Number.isNaN(valor.getTime())) return null;
  return new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(valor);
};

// Convierte una fecha a milisegundos para ordenar cronológicamente sin generar NaN.
const instante = (fecha) => {
  if (!fecha) return 0;
  const valor = typeof fecha?.toMillis === 'function'
    ? fecha.toMillis()
    : new Date(fecha).getTime();
  return Number.isFinite(valor) ? valor : 0;
};

// Valida y normaliza cada documento de Firestore antes de renderizarlo.
const normalizarResena = (documento) => {
  const datos = documento.data();
  const puntuacion = Number(datos.calificacion ?? datos.rating);
  const comentario = String(datos.comentario ?? '').trim();
  const nombre = String(datos.nombre ?? '').trim();

  if (datos.publicada !== true || !nombre || !comentario ||
      !Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > 5) {
    return null;
  }

  return {
    id: documento.id,
    nombre,
    comentario,
    puntuacion,
    servicio: String(datos.servicio ?? datos.servivio ?? '').trim(),
    fecha: datos.fecha ?? null,
    fotoUrl: limpiarUrlFoto(datos.fotoUrl ?? datos.avatarUrl ?? datos.foto),
  };
};

// Muestra la foto del cliente si existe y carga bien; si falla o no existe, muestra iniciales.
const AvatarResena = ({ nombre, fotoUrl }) => {
  const [errorImagen, setErrorImagen] = useState(false);

  useEffect(() => {
    setErrorImagen(false);
  }, [fotoUrl]);

  const mostrarFoto = Boolean(fotoUrl) && !errorImagen;

  return (
    <span
      aria-hidden="true"
      style={{
        flex: '0 0 44px',
        width: 44,
        height: 44,
        borderRadius: '50%',
        overflow: 'hidden',
        display: 'grid',
        placeItems: 'center',
        background: mostrarFoto
          ? 'rgba(20, 8, 36, 0.85)'
          : 'linear-gradient(135deg, rgba(138, 43, 226, 0.42), rgba(217, 119, 87, 0.28))',
        border: `1.5px solid ${mostrarFoto ? COLOR.lima : 'rgba(204, 255, 0, 0.45)'}`,
        color: COLOR.lima,
        fontSize: 13,
        fontWeight: 800,
        letterSpacing: '0.04em',
      }}
    >
      {mostrarFoto ? (
        <img
          src={fotoUrl}
          alt={`Foto de ${nombre}`}
          width="44"
          height="44"
          loading="lazy"
          decoding="async"
          onError={() => setErrorImagen(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        obtenerIniciales(nombre)
      )}
    </span>
  );
};

// Tarjetas fantasma mientras se consultan las reseñas en Firestore.
const SkeletonResenas = () => (
  <div
    role="status"
    aria-live="polite"
    aria-label="Cargando opiniones publicadas"
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
      gap: 18,
    }}
  >
    {[0, 1, 2].map((item) => (
      <div
        key={item}
        style={{
          background: 'linear-gradient(155deg, rgba(50,25,78,0.68), rgba(30,11,54,0.85))',
          border: `1px solid ${COLOR.borde}`,
          borderRadius: 22,
          padding: '27px 25px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          minHeight: 220,
        }}
      >
        <div style={{ width: 96, height: 14, borderRadius: 999, background: 'rgba(204,255,0,0.16)' }} />
        <div style={{ width: '95%', height: 14, borderRadius: 8, background: 'rgba(242,240,247,0.12)' }} />
        <div style={{ width: '82%', height: 14, borderRadius: 8, background: 'rgba(242,240,247,0.12)' }} />
        <div style={{ width: '64%', height: 14, borderRadius: 8, background: 'rgba(242,240,247,0.10)' }} />
        <div style={{
          marginTop: 'auto',
          paddingTop: 14,
          borderTop: '1px solid rgba(242,240,247,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(138,43,226,0.28)' }} />
          <div style={{ display: 'grid', gap: 6, flex: 1 }}>
            <div style={{ width: '48%', height: 13, borderRadius: 6, background: 'rgba(242,240,247,0.16)' }} />
            <div style={{ width: '34%', height: 11, borderRadius: 6, background: 'rgba(242,240,247,0.10)' }} />
          </div>
        </div>
      </div>
    ))}
  </div>
);

const Estrellas = ({ puntuacion }) => (
  <span role="img" aria-label={`${puntuacion} de 5 estrellas`} style={{ color: COLOR.lima, letterSpacing: '0.12em' }}>
    {'★'.repeat(puntuacion)}<span style={{ color: 'rgba(242,240,247,0.24)' }}>{'★'.repeat(5 - puntuacion)}</span>
  </span>
);

const Beneficio = ({ titulo, texto, simbolo }) => (
  <div style={{
    padding: '22px 20px',
    borderRadius: 18,
    background: 'rgba(41, 19, 67, 0.72)',
    border: `1px solid ${COLOR.borde}`,
    minWidth: 0,
  }}>
    <span aria-hidden="true" style={{ color: COLOR.lima, fontSize: 25 }}>{simbolo}</span>
    <h3 style={{ color: COLOR.texto, fontSize: '1.05rem', margin: '10px 0 8px' }}>{titulo}</h3>
    <p style={{ color: COLOR.secundario, lineHeight: 1.65, margin: 0 }}>{texto}</p>
  </div>
);

export const ResenasPage = () => {
  // Actualiza el título de la pestaña y la meta descripción al ingresar a Reseñas.
  usePageMeta({
    title: 'Reseñas y Experiencias',
    description: 'Opiniones reales y autorizadas de clientes sobre nuestros servicios de diseño web, branding y diseño digital.',
  });

  const [resenas, setResenas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [orden, setOrden] = useState('recientes');
  const [servicioActivo, setServicioActivo] = useState('todos');

  useEffect(() => {
    let activo = true;

    const consulta = query(
      collection(db, 'resenas'),
      where('publicada', '==', true),
      limit(24),
    );

    getDocs(consulta)
      .then((respuesta) => {
        if (!activo) return;
        setResenas(respuesta.docs.map(normalizarResena).filter(Boolean));
      })
      .catch((fallo) => {
        if (!activo) return;
        console.error('No se pudieron cargar las reseñas publicadas:', fallo);
        setError(true);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => { activo = false; };
  }, []);

  // Extrae los servicios únicos de las reseñas publicadas para armar los filtros.
  const serviciosDisponibles = useMemo(() => {
    const setServicios = new Set(
      resenas.map((r) => r.servicio).filter(Boolean),
    );
    return ['todos', ...Array.from(setServicios)];
  }, [resenas]);

  useEffect(() => {
    if (!serviciosDisponibles.includes(servicioActivo)) {
      setServicioActivo('todos');
    }
  }, [serviciosDisponibles, servicioActivo]);

  const opinionesFiltradasYOrdenadas = useMemo(() => {
    const filtradas = servicioActivo === 'todos'
      ? resenas
      : resenas.filter((r) => r.servicio === servicioActivo);

    return [...filtradas].sort((a, b) => orden === 'valoradas'
      ? b.puntuacion - a.puntuacion || instante(b.fecha) - instante(a.fecha)
      : instante(b.fecha) - instante(a.fecha));
  }, [resenas, orden, servicioActivo]);

  const promedio = resenas.length
    ? resenas.reduce((acumulado, opinion) => acumulado + opinion.puntuacion, 0) / resenas.length
    : null;

  return (
    <main style={{
      background: `radial-gradient(ellipse at 85% 5%, rgba(138,43,226,0.22), transparent 45%),
        radial-gradient(ellipse at 10% 50%, rgba(217,119,87,0.09), transparent 48%), ${COLOR.fondo}`,
      color: COLOR.texto,
      minHeight: '70vh',
      padding: 'clamp(48px, 7vw, 92px) 20px 88px',
    }}>
      <div style={{ maxWidth: 1160, margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'clamp(28px, 5vw, 68px)',
          marginBottom: 48,
        }}>
          <header style={{ flex: '1 1 500px', minWidth: 'min(100%, 300px)', maxWidth: 820 }}>
            <p style={{ color: COLOR.lima, fontWeight: 800, letterSpacing: '0.18em', fontSize: 12, marginBottom: 16 }}>
              CONFIANZA QUE SE CONSTRUYE
            </p>
            <h1 style={{
              color: COLOR.texto,
              fontSize: 'clamp(2.1rem, 5vw, 4.3rem)',
              lineHeight: 1.13,
              letterSpacing: '-0.045em',
              margin: '0 0 18px',
              fontWeight: 800,
            }}>
              Cada proyecto tiene una <span style={{ color: COLOR.lima }}>historia.</span>
            </h1>
            <p style={{ color: COLOR.secundario, fontSize: 'clamp(1rem, 1.8vw, 1.18rem)', lineHeight: 1.75, maxWidth: 690 }}>
              Nos importa tanto lo que diseñamos como la experiencia de trabajar juntos.
              Acá compartimos opiniones que nuestros clientes hayan autorizado a publicar.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 26 }}>
              <Link className="cta-button main-cta" to="/contacto" style={{ textDecoration: 'none' }}>
                Contanos tu proyecto
              </Link>
              <Link className="cta-button secondary-cta" to="/productos" style={{ textDecoration: 'none' }}>
                Explorar servicios
              </Link>
            </div>
          </header>

          <div style={{
            flex: '0 1 318px',
            width: 'min(100%, 318px)',
            maxWidth: 318,
            marginInline: 'auto',
            display: 'grid',
            placeItems: 'center',
            position: 'relative',
          }}>
            <img
              src="/img/osky/fenix-osky.webp"
              alt="Logo de Osky Diseños con el ave fénix"
              width="318"
              height="318"
              decoding="async"
              style={{
                display: 'block',
                width: '100%',
                height: 'auto',
                borderRadius: '50%',
                filter: 'drop-shadow(0 0 32px rgba(138, 43, 226, 0.42))',
              }}
            />
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 255px), 1fr))',
          gap: 16,
          marginBottom: 56,
        }}>
          <Beneficio simbolo="✦" titulo="Opiniones auténticas" texto="Solo publicamos experiencias autorizadas, sin cifras inventadas ni testimonios de ejemplo." />
          <Beneficio simbolo="◇" titulo="Atención cercana" texto="Cada consulta comienza escuchando las necesidades de tu marca y sus objetivos." />
          <Beneficio simbolo="↗" titulo="Diseño con propósito" texto="Buscamos que cada pieza comunique mejor y resulte útil para tu negocio." />
        </div>

        <section aria-labelledby="titulo-resenas">
          <div style={{
            display: 'flex', alignItems: 'end', justifyContent: 'space-between',
            gap: 20, flexWrap: 'wrap', marginBottom: 18,
          }}>
            <div>
              <p style={{ color: COLOR.terracota, letterSpacing: '0.14em', fontSize: 12, fontWeight: 800, margin: '0 0 8px' }}>
                VOCES DE NUESTROS CLIENTES
              </p>
              <h2 id="titulo-resenas" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', margin: 0, color: COLOR.texto }}>
                Experiencias compartidas
              </h2>
            </div>
            {!cargando && !error && resenas.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                {promedio !== null && (
                  <span style={{ fontSize: 14, color: COLOR.secundario }}>
                    <strong style={{ color: COLOR.lima, fontSize: 22 }}>{promedio.toFixed(1).replace('.', ',')}</strong>
                    {' '}/ 5 · {opinionesFiltradasYOrdenadas.length}{' '}
                    {opinionesFiltradasYOrdenadas.length === 1 ? 'opinión mostrada' : 'opiniones mostradas'}
                  </span>
                )}
                <label htmlFor="orden-resenas" style={{ color: COLOR.secundario, fontSize: 14 }}>
                  Ordenar{' '}
                  <select
                    id="orden-resenas"
                    value={orden}
                    onChange={(evento) => setOrden(evento.target.value)}
                    style={{
                      color: COLOR.texto, background: COLOR.superficie,
                      border: `1px solid ${COLOR.borde}`, borderRadius: 10,
                      padding: '9px 12px', marginLeft: 6,
                    }}
                  >
                    <option value="recientes">Más recientes</option>
                    <option value="valoradas">Mayor valoración</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          {!cargando && !error && serviciosDisponibles.length > 2 && (
            <div
              role="group"
              aria-label="Filtrar reseñas por servicio"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}
            >
              {serviciosDisponibles.map((servicio) => {
                const activa = servicioActivo === servicio;
                return (
                  <button
                    key={servicio}
                    type="button"
                    onClick={() => setServicioActivo(servicio)}
                    style={{
                      border: `1px solid ${activa ? COLOR.lima : COLOR.borde}`,
                      borderRadius: 999,
                      padding: '7px 14px',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: activa ? COLOR.lima : 'rgba(41, 19, 67, 0.72)',
                      color: activa ? COLOR.fondo : COLOR.texto,
                    }}
                  >
                    {servicio === 'todos' ? 'Todos los servicios' : servicio}
                  </button>
                );
              })}
            </div>
          )}

          {cargando ? (
            <SkeletonResenas />
          ) : error ? (
            <div role="alert" style={{ padding: 32, border: `1px solid ${COLOR.borde}`, borderRadius: 20, background: 'rgba(41,19,67,0.72)' }}>
              <h3 style={{ color: COLOR.texto, marginTop: 0 }}>Las opiniones no están disponibles por el momento</h3>
              <p style={{ color: COLOR.secundario, lineHeight: 1.7 }}>
                No pudimos acceder a las reseñas. Podés explorar nuestros servicios o escribirnos directamente.
              </p>
              <Link to="/contacto" style={{ color: COLOR.lima, fontWeight: 700 }}>Contactarnos</Link>
            </div>
          ) : opinionesFiltradasYOrdenadas.length === 0 ? (
            <div style={{
              border: `1px solid ${COLOR.borde}`, borderRadius: 22, padding: 'clamp(25px, 5vw, 48px)',
              background: 'linear-gradient(125deg, rgba(41,19,67,0.96), rgba(30,11,54,0.92))',
            }}>
              <span aria-hidden="true" style={{ color: COLOR.lima, fontSize: 32 }}>✧</span>
              <h3 style={{ fontSize: '1.45rem', color: COLOR.texto, margin: '12px 0' }}>Muy pronto, experiencias para compartir</h3>
              <p style={{ color: COLOR.secundario, maxWidth: 620, lineHeight: 1.75 }}>
                Todavía no hay opiniones publicadas para este filtro. Preferimos mostrar testimonios auténticos
                antes que valoraciones de ejemplo. ¿Trabajaste con nosotros? Escribinos para compartir tu experiencia.
              </p>
              <Link to="/contacto" style={{ display: 'inline-block', color: COLOR.lima, fontWeight: 800, marginTop: 12 }}>
                Quiero dejar mi opinión
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))', gap: 18 }}>
              {opinionesFiltradasYOrdenadas.map((resena) => (
                <article key={resena.id} style={{
                  background: 'linear-gradient(155deg, rgba(50,25,78,0.92), rgba(30,11,54,0.95))',
                  border: `1px solid ${COLOR.borde}`, borderRadius: 22, padding: '27px 25px',
                  display: 'flex', flexDirection: 'column', gap: 15, minWidth: 0,
                }}>
                  <Estrellas puntuacion={resena.puntuacion} />
                  <p style={{ color: COLOR.texto, lineHeight: 1.75, margin: 0, overflowWrap: 'anywhere', flex: 1 }}>
                    “{resena.comentario}”
                  </p>
                  <div style={{
                    paddingTop: 15,
                    borderTop: '1px solid rgba(242,240,247,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    minWidth: 0,
                  }}>
                    <AvatarResena nombre={resena.nombre} fotoUrl={resena.fotoUrl} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <strong style={{ display: 'block', color: COLOR.texto, overflowWrap: 'anywhere' }}>
                        {resena.nombre}
                      </strong>
                      {(resena.servicio || formatearFecha(resena.fecha)) && (
                        <span style={{ display: 'block', color: COLOR.secundario, marginTop: 4, fontSize: 13 }}>
                          {[resena.servicio, formatearFecha(resena.fecha)].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};