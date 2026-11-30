import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Guardián de rutas privadas: envuelve páginas en App.jsx que requieran sesión iniciada
// y, opcionalmente, uno o más roles específicos (ej. rolesPermitidos={['admin']}).
export const ProtectedRoute = ({ children, rolesPermitidos = [] }) => {
  const { user, rol, loading } = useAuth();

  // Espera a que AuthProvider termine de consultar Firebase Auth y el rol en Firestore;
  // sin este corte, al recargar una ruta privada redirigiría por error a /login antes de tiempo.
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <p style={{ fontSize: '1.2rem', color: '#ffd700' }}>⏳ Verificando permisos...</p>
      </div>
    );
  }

  // Si no hay sesión activa, reemplaza el historial ("replace") al mandar a /login
  // para no dejar la ruta protegida como paso atrás inmediato.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si se exigieron roles y el "rol" actual no está incluido, bloquea el renderizado de "children".
  // Si un usuario admin ve "Acceso Denegado", revisar su campo "rol" en Firestore ("usuarios/{uid}")
  // y cómo lo lee AuthProvider.
  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(rol)) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', maxWidth: '500px', margin: '0 auto' }}>
        <h2 style={{ color: '#ff6b6b' }}>⛔ Acceso Denegado</h2>
        <p style={{ margin: '15px 0' }}>No tenés permisos de administrador para ver esta sección.</p>
      </div>
    );
  }

  return children;
};