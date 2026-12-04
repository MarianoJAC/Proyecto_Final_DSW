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
import { db, isFirebaseConfigured, storage } from '../lib/firebase'

function requireFirebaseAdmin(esAdmin) {
  if (!esAdmin) throw new Error('Solo una cuenta administradora puede modificar el catálogo.')
  if (!isFirebaseConfigured || !db || !storage) {
    throw new Error('Configurá Firestore y Firebase Storage antes de administrar productos.')
  }
}

export async function listarProductosAdmin(esAdmin) {
  requireFirebaseAdmin(esAdmin)
  const snapshot = await getDocs(collection(db, 'products'))
  return snapshot.docs.map((documento) => ({ id: documento.id, ...documento.data() }))
}

export async function crearProductoAdmin({ producto, imagen, esAdmin }) {
  requireFirebaseAdmin(esAdmin)
  const referenciaProducto = doc(collection(db, 'products'))
  const extension = imagen.type === 'image/jpeg' ? 'jpg' : imagen.type.split('/')[1]
  const rutaImagen = `products/${referenciaProducto.id}/imagen.${extension}`
  const referenciaImagen = ref(storage, rutaImagen)

  await uploadBytes(referenciaImagen, imagen, { contentType: imagen.type })
  const imagenUrl = await getDownloadURL(referenciaImagen)

  try {
    await setDoc(referenciaProducto, {
      ...producto,
      imagenUrl,
      imagenPath: rutaImagen,
    })
  } catch (error) {
    await deleteObject(referenciaImagen).catch(() => {})
    throw error
  }

  return { id: referenciaProducto.id, ...producto, imagenUrl, imagenPath: rutaImagen }
}

export async function eliminarProductoAdmin(producto, esAdmin) {
  requireFirebaseAdmin(esAdmin)
  await deleteDoc(doc(db, 'products', producto.id))
  if (producto.imagenPath) {
    await deleteObject(ref(storage, producto.imagenPath)).catch((error) => {
      console.error('No se pudo eliminar la imagen asociada:', error)
    })
  }
}
