import { useState } from 'react';
import { FiSend } from 'react-icons/fi';
import { usePageMeta } from '../hooks/usePageMeta';

// Endpoint externo de Formspree para recibir las consultas sin backend propio.
// Si en algún momento no llegan mensajes o devuelve 404/403, revisar el ID del formulario
// en el panel de Formspree y verificar que el dominio esté habilitado allí.
const FORM_ENDPOINT = 'https://formspree.io/f/xvgwzvnj';
const MAX_MENSAJE = 3000;

/**
 * Página de contacto ("/contacto"): permite enviar consultas por Formspree
 * con feedback accesible, prevención de duplicados y metadatos propios.
 */
export const ContactoPage = () => {
  // Actualiza el título de la pestaña y la meta descripción al entrar a Contacto.
  usePageMeta({
    title: 'Contacto y Presupuestos',
    description: 'Escribinos para consultar por diseño web, identidad visual o piezas gráficas a medida para tu marca.',
  });

  const [enviando, setEnviando] = useState(false);
  const [estado, setEstado] = useState(null);
  const [longitudMensaje, setLongitudMensaje] = useState(0);

  // Envío asíncrono mediante fetch con FormData para evitar recargar la página
  // y poder mostrar feedback visual inline sin perder la navegación de React Router.
  const enviarConsulta = async (evento) => {
    evento.preventDefault();

    // Evita envíos duplicados si el usuario hace varios clics antes de que responda la red.
    if (enviando) return;

    const formulario = evento.currentTarget;

    // Se arma FormData antes de cambiar "enviando" a true por si algún input cambia
    // al deshabilitarse (en inputs estándar no pasa, pero es buena práctica capturarlo ya).
    const datosFormulario = new FormData(formulario);

    setEnviando(true);
    setEstado(null);

    try {
      const respuesta = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: datosFormulario,
        headers: {
          // Pedimos JSON para que Formspree devuelva errores estructurados en "errors"
          // en lugar de una página HTML genérica.
          Accept: 'application/json',
        },
      });

      // Se intenta parsear el cuerpo como JSON de forma segura porque no todas las
      // respuestas o errores intermedios garantizan devolver JSON válido.
      let resultado = null;

      try {
        resultado = await respuesta.json();
      } catch {
        // Si no viene JSON, se deja null y se informa al menos el código HTTP.
      }

      if (!respuesta.ok) {
        const detalles = Array.isArray(resultado?.errors)
          ? resultado.errors
              .map((error) => error.message)
              .filter(Boolean)
              .join('. ')
          : resultado?.error || resultado?.message || '';

        throw new Error(
          `Formspree respondió HTTP ${respuesta.status}` +
          (detalles ? `: ${detalles}` : '')
        );
      }

      formulario.reset();
      setLongitudMensaje(0);

      setEstado({
        tipo: 'exito',
        mensaje:
          '¡Consulta enviada correctamente! Gracias por comunicarte con Osky Diseños.',
      });
    } catch (error) {
      // Si el error es TypeError en fetch, normalmente es corte de red, CORS/bloqueo
      // de extensiones (adblockers/privacidad) o URL inválida.
      console.error('Error de contacto:', error);

      setEstado({
        tipo: 'error',
        mensaje:
          error instanceof TypeError
            ? 'No se pudo establecer conexión con Formspree. Revisá la conexión o los bloqueos del navegador.'
            : `No se pudo enviar la consulta. ${error.message}`,
      });
    } finally {
      // Siempre libera el estado de carga al terminar, haya salido bien o mal.
      setEnviando(false);
    }
  };

  return (
    <>
      {/* Encabezado hero con ruta absoluta desde public/ y respaldo al SVG del logo */}
      <section className="hero parallax">
        <div className="hero-content">
          <div className="hero-image-container">
            <img
              src="/img/osky/fenix-osky.webp"
              alt="Logo de Osky Diseños"
              className="hero-main-image"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = '/img/Logo_for_Osky_Diseños.svg';
              }}
            />
          </div>
          <h1 className="typewriter">Hablemos de tu Proyecto</h1>
          <p className="subtitle fade-in delay-2">
            Diseño web y gráfico que convierte ideas en marcas reales
          </p>
          <p className="subtitle fade-in delay-3">
            ¡No dejes para mañana el diseño que podés tener hoy!
          </p>
        </div>
      </section>

      <section className="contact-section-page">
        <div className="contact-container">
          <h2>¡Empecemos tu proyecto hoy!</h2>

          {/* "action" y "method" quedan como respaldo estándar HTML además del onSubmit */}
          <form
            action={FORM_ENDPOINT}
            method="POST"
            className="contact-form"
            onSubmit={enviarConsulta}
            aria-busy={enviando}
          >
            <div className="form-group">
              <label htmlFor="nombre">Nombre completo</label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                required
                autoComplete="name"
                maxLength={120}
                placeholder="Juan Pérez"
                disabled={enviando}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Correo electrónico</label>
              <input
                type="email"
                id="email"
                name="email"
                required
                autoComplete="email"
                maxLength={254}
                placeholder="juan@ejemplo.com"
                disabled={enviando}
              />
            </div>

            <div className="form-group">
              <label htmlFor="telefono">Teléfono (opcional)</label>
              <input
                type="tel"
                id="telefono"
                name="telefono"
                autoComplete="tel"
                maxLength={40}
                placeholder="+54 9 11 1234-5678"
                disabled={enviando}
              />
            </div>

            {/* El atributo name="message" es el nombre estándar que Formspree suele mapear
                como cuerpo principal del mensaje y "Reply-To" */}
            <div className="form-group">
              <label htmlFor="mensaje">¿En qué puedo ayudarte?</label>
              <textarea
                id="mensaje"
                name="message"
                rows={6}
                required
                minLength={10}
                maxLength={MAX_MENSAJE}
                placeholder="Quiero un sitio web para mi emprendimiento..."
                disabled={enviando}
                onChange={(evento) => setLongitudMensaje(evento.target.value.length)}
              />
              <small
                style={{
                  display: 'block',
                  marginTop: 6,
                  fontSize: '0.78rem',
                  color: 'rgba(242, 240, 247, 0.72)',
                  textAlign: 'right',
                }}
              >
                {longitudMensaje} / {MAX_MENSAJE}
              </small>
            </div>

            {/* Anuncio accesible del resultado: usa role="alert" para errores críticos
                y role="status" para confirmaciones */}
            {estado && (
              <p
                role={estado.tipo === 'error' ? 'alert' : 'status'}
                aria-live={estado.tipo === 'error' ? 'assertive' : 'polite'}
                style={{
                  color: estado.tipo === 'error' ? '#FFB4B4' : '#CCFF00',
                  fontWeight: 600,
                  marginBottom: '16px',
                }}
              >
                {estado.mensaje}
              </p>
            )}

            <button
              type="submit"
              className="cta-button main-cta"
              disabled={enviando}
              aria-disabled={enviando}
            >
              <FiSend size={18} aria-hidden="true" />
              {' '}{enviando ? 'Enviando consulta...' : 'Enviar consulta'}
            </button>
          </form>
        </div>
      </section>
    </>
  );
};