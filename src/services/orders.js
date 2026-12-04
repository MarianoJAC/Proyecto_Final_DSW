import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../lib/firebase'

const CLAVE_DEMO = 'pedidos-demo'

function ordenarPorFechaDescendente(pedidos) {
  return pedidos.sort((a, b) => {
    const fechaA = typeof a.fecha?.toDate === 'function'
      ? a.fecha.toDate().getTime()
      : new Date(a.fecha).getTime()
    const fechaB = typeof b.fecha?.toDate === 'function'
      ? b.fecha.toDate().getTime()
      : new Date(b.fecha).getTime()
    return fechaB - fechaA
  })
}

export async function crearPedido(pedido) {
  if (!isFirebaseConfigured) {
    const pedidos = JSON.parse(localStorage.getItem(CLAVE_DEMO) || '[]')
    const registro = {
      ...pedido,
      id: `demo-${Date.now()}`,
      fecha: new Date().toISOString(),
      estado: 'pendiente',
    }
    localStorage.setItem(CLAVE_DEMO, JSON.stringify([...pedidos, registro]))
    return { ...registro, demo: true }
  }

  const referencia = await addDoc(collection(db, 'orders'), {
    propietarioUid: pedido.uid,
    cliente: pedido.cliente,
    items: pedido.items,
    total: pedido.total,
    mensaje: pedido.mensaje,
    estado: 'pendiente',
    fecha: serverTimestamp(),
  })

  return { id: referencia.id, ...pedido }
}

export async function obtenerPedidosUsuario(uid) {
  if (!isFirebaseConfigured) {
    const pedidos = JSON.parse(localStorage.getItem(CLAVE_DEMO) || '[]')
      .filter((pedido) => pedido.uid === uid)
    return ordenarPorFechaDescendente(pedidos)
  }

  const pedidosQuery = query(
    collection(db, 'orders'),
    where('propietarioUid', '==', uid),
  )
  const snapshot = await getDocs(pedidosQuery)
  const pedidos = snapshot.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }))
  return ordenarPorFechaDescendente(pedidos)
}
