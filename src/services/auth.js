import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../lib/firebase'

function requireFirebase() {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error('La autenticación requiere configurar Firebase en el archivo .env.')
  }
}

export function observarSesion(callback) {
  requireFirebase()
  return onAuthStateChanged(auth, callback)
}

export async function registrarUsuario({ nombre, apellido, email, password }) {
  requireFirebase()
  await setPersistence(auth, browserLocalPersistence)
  const credencial = await createUserWithEmailAndPassword(auth, email, password)
  const perfil = { nombre, apellido, email: email.toLowerCase() }

  try {
    await updateProfile(credencial.user, { displayName: `${nombre} ${apellido}` })
    await setDoc(doc(db, 'users', credencial.user.uid), {
      ...perfil,
      rol: 'usuario',
      creadoEn: new Date().toISOString(),
    })
  } catch (error) {
    await credencial.user.delete()
    throw error
  }

  return credencial.user
}

export async function iniciarSesion(identificador, password) {
  requireFirebase()
  await setPersistence(auth, browserLocalPersistence)
  const valorIngresado = identificador.trim().toLowerCase()
  const email = valorIngresado === 'admin' ? 'admin@admin.com' : valorIngresado

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Ingresá un correo válido o el alias admin.')
  }

  const credencial = await signInWithEmailAndPassword(auth, email, password)
  return credencial.user
}

export async function cerrarSesion() {
  requireFirebase()
  await signOut(auth)
}
