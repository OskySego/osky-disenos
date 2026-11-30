import { createContext, useContext } from 'react';

// Contexto y hook separados del Provider para mantener Fast Refresh limpio en Vite
// y evitar ciclos de importación entre componentes y el proveedor de autenticación.
export const AuthContext = createContext(null);

// Hook de acceso global al estado de sesión y acciones de autenticación (user, rol, loading, signup, login, logout).
export const useAuth = () => useContext(AuthContext);