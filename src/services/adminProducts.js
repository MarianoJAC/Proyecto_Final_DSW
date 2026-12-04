import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from 'firebase/firestore'
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage'
import { auth, db, isFirebaseConfigured, storage } from '../lib/firebase'

const TIMEOUT_OPERACION_MS = 30000

function requireAuthenticated() {
  if (!isFirebaseConfigured || !auth?.currentUser || !db) {
    throw new Error('Iniciá sesión y configurá Firestore para administrar productos.')
  }
}

async function conTiempoLimite(promesa, operacion) {
  let temporizador
  try {
    return await Promise.race([
      promesa,
      new Promise((_, reject) => {
        temporizador = setTimeout(
          () => reject(new Error(`La operación de ${operacion} superó 30 segundos. Revisá Firebase y la conexión.`)),
          TIMEOUT_OPERACION_MS,
        )
      }),
    ])
  } finally {
    clearTimeout(temporizador)
  }
}

function detalleError(error) {
  return error.code ? `${error.code}: ${error.message}` : error.message
}

export async function listarProductosAdmin() {
  requireAuthenticated()
  const snapshot = await getDocs(collection(db, 'products'))
  return snapshot.docs.map((documento) => ({ id: documento.id, ...documento.data() }))
}

export async function crearProductoAdmin({ producto, imagen }) {
  requireAuthenticated()
  const referenciaProducto = doc(collection(db, 'products'))
  let datosProducto = { ...producto }
  let referenciaImagen = null

  if (imagen) {
    if (!storage) throw new Error('Firebase Storage no está disponible; quitá la imagen o habilitá Storage.')

    const extension = imagen.type === 'image/jpeg' ? 'jpg' : imagen.type.split('/')[1]
    const rutaImagen = `products/${referenciaProducto.id}/imagen.${extension}`
    referenciaImagen = ref(storage, rutaImagen)

    try {
      await conTiempoLimite(
        uploadBytes(referenciaImagen, imagen, { contentType: imagen.type }),
        'subir la imagen',
      )
      datosProducto = {
        ...datosProducto,
        imagenUrl: await conTiempoLimite(getDownloadURL(referenciaImagen), 'obtener la imagen'),
        imagenPath: rutaImagen,
      }
    } catch (error) {
      const detalle = detalleError(error)
      throw new Error(`No se pudo subir la imagen. ${detalle || 'Revisá Storage y sus reglas.'}`)
    }
  }

  try {
    await conTiempoLimite(setDoc(referenciaProducto, datosProducto), 'guardar el producto en Firestore')
  } catch (error) {
    if (referenciaImagen) await deleteObject(referenciaImagen).catch(() => {})
    const detalle = detalleError(error)
    throw new Error(`No se pudo guardar el producto en Firestore. ${detalle || 'Revisá sus reglas.'}`)
  }

  return { id: referenciaProducto.id, ...datosProducto }
}

export async function eliminarProductoAdmin(producto) {
  requireAuthenticated()
  await deleteDoc(doc(db, 'products', producto.id))
  if (producto.imagenPath && storage) {
    await deleteObject(ref(storage, producto.imagenPath)).catch((error) => {
      console.error('No se pudo eliminar la imagen asociada:', error)
    })
  }
}
