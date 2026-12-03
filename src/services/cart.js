import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../lib/firebase'

export async function cargarCarrito(uid) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('El carrito de usuario requiere configurar Firebase.')
  }

  const snapshot = await getDoc(doc(db, 'carts', uid))
  return snapshot.exists() && Array.isArray(snapshot.data().items)
    ? snapshot.data().items
    : []
}

export async function guardarCarrito(uid, items) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('El carrito de usuario requiere configurar Firebase.')
  }

  await setDoc(doc(db, 'carts', uid), {
    items,
    actualizadoEn: new Date().toISOString(),
  })
}
