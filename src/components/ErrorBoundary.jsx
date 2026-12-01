import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { tieneError: false };
  }

  static getDerivedStateFromError() {
    return { tieneError: true };
  }

  componentDidCatch(error, info) {
    console.error('Error capturado por ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.tieneError) {
      return (
        <main
          style={{
            minHeight: '75vh',
            display: 'grid',
            placeItems: 'center',
            padding: '48px 20px',
            background:
              'radial-gradient(ellipse at 50% 0%, #351252 0%, #1e0b36 55%, #130821 100%)',
            color: '#f2f0f7',
            fontFamily: "'Montserrat', sans-serif",
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: 520,
              width: '100%',
              padding: '32px 24px',
              borderRadius: 22,
              background: 'rgba(41, 19, 67, 0.85)',
              border: '1px solid rgba(177, 99, 255, 0.42)',
            }}
          >
            <p
              style={{
                color: '#ccff00',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.16em',
                margin: '0 0 10px',
              }}
            >
              OSKY DISEÑOS · AVISO DEL SISTEMA
            </p>
            <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', margin: '0 0 12px' }}>
              Algo no salió como esperábamos
            </h1>
            <p style={{ color: '#c9bed7', lineHeight: 1.65, margin: '0 0 24px' }}>
              Ocurrió un inconveniente inesperado al mostrar esta vista. Podés intentar recargar
              la sección o volver al inicio.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '11px 18px',
                  borderRadius: 12,
                  border: '1px solid #ccff00',
                  background: '#ccff00',
                  color: '#1e0b36',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Recargar página
              </button>
              <a
                href="/"
                style={{
                  padding: '11px 18px',
                  borderRadius: 12,
                  border: '1px solid rgba(177, 99, 255, 0.55)',
                  background: 'rgba(138, 43, 226, 0.2)',
                  color: '#f2f0f7',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                Ir al inicio
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}