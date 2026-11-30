import { useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [rol, setRol] = useState(null);
  const [loading, setLoading] = useState(true);

  // Escucha cambios globales de sesión en Firebase Auth (login, logout, recarga de página).
  // Como el Provider rodea toda la app, la sesión queda activa en cualquier vista hasta llamar a logout().
  // Si un usuario con rol "admin" figura como "cliente", revisar que su documento en
  // Firestore ("usuarios/{uid}") tenga exactamente el campo "rol: 'admin'" y permisos de lectura.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          const userDocRef = doc(db, 'usuarios', currentUser.uid);
          const userSnap = await getDoc(userDocRef);
          setRol(userSnap.exists() ? userSnap.data().rol || 'cliente' : 'cliente');
        } catch (err) {
          // Si falla la lectura del documento (por red o reglas), cae en "cliente"
          // para no bloquear la sesión ni otorgar permisos elevados por error.
          console.error('Error al obtener rol del usuario:', err);
          setRol('cliente');
        }
      } else {
        setRol(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Crea la cuenta en Firebase Auth y genera su perfil inicial en Firestore ("usuarios/{uid}").
  // Si el usuario queda autenticado pero sin documento en Firestore, revisar las reglas
  // de escritura sobre "usuarios/{uid}" al registrarse.
  const signup = async (email, password, nombre) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const nuevoUsuario = userCredential.user;

    await setDoc(doc(db, 'usuarios', nuevoUsuario.uid), {
      nombre: nombre.trim(),
      email: nuevoUsuario.email,
      rol: 'cliente',
      fechaRegistro: new Date().toISOString(),
    });

    setRol('cliente');
    return userCredential;
  };

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  // "loading" permite que las rutas protegidas esperen a que Firebase resuelva la sesión
  // antes de redirigir por error a /login al refrescar la página.
  return (
    <AuthContext.Provider value={{ user, rol, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};