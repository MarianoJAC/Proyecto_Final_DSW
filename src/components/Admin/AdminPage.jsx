import { useEffect, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { crearProductoAdmin, eliminarProductoAdmin, listarProductosAdmin } from '../../services/adminProducts'
import ProductForm from './ProductForm'
import ProductList from './ProductList'

function AdminPage() {
  const { esAdmin, cargandoPerfil, usuario } = useAuth()
  const [estado, setEstado] = useState({ productos: [], cargando: true, error: '' })
  const [guardando, setGuardando] = useState(false)
  const [eliminandoId, setEliminandoId] = useState(null)
  const [aviso, setAviso] = useState('')
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    if (cargandoPerfil || !esAdmin) return undefined

    let activo = true
    listarProductosAdmin(esAdmin)
      .then((productos) => {
        if (activo) setEstado({ productos, cargando: false, error: '' })
      })
      .catch((errorCarga) => {
        if (activo) {
          setEstado((actual) => ({
            ...actual,
            cargando: false,
            error: errorCarga.message || 'No se pudieron cargar los productos.',
          }))
        }
      })

    return () => { activo = false }
  }, [cargandoPerfil, esAdmin, recarga])

  const recargarProductos = async () => {
    setEstado((actual) => ({ ...actual, cargando: true, error: '' }))
    try {
      const productos = await listarProductosAdmin(esAdmin)
      setEstado({ productos, cargando: false, error: '' })
    } catch (errorCarga) {
      setEstado((actual) => ({
        ...actual,
        cargando: false,
        error: errorCarga.message || 'No se pudieron cargar los productos.',
      }))
    }
  }

  const crear = async ({ producto, imagen }) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(imagen.type) || imagen.size > 5 * 1024 * 1024) {
      throw new Error('Usá una imagen JPG, PNG o WebP de hasta 5 MB.')
    }
    setGuardando(true)
    setAviso('')
    try {
      await crearProductoAdmin({ producto, imagen, esAdmin })
      setAviso('Producto agregado al catálogo.')
      setRecarga((actual) => actual + 1)
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (producto) => {
    if (!window.confirm(`¿Querés quitar “${producto.nombre}” del catálogo?`)) return
    setEliminandoId(producto.id)
    setEstado((actual) => ({ ...actual, error: '' }))
    setAviso('')
    try {
      await eliminarProductoAdmin(producto, esAdmin)
      setEstado((actual) => ({
        ...actual,
        productos: actual.productos.filter((item) => item.id !== producto.id),
      }))
      setAviso('Producto quitado del catálogo.')
    } catch (errorEliminacion) {
      setEstado((actual) => ({
        ...actual,
        error: errorEliminacion.message || 'No se pudo quitar el producto.',
      }))
    } finally {
      setEliminandoId(null)
    }
  }

  if (cargandoPerfil) return <p className="estado" role="status">Verificando permisos…</p>
  if (!esAdmin) return <p className="estado estado-error" role="alert">Esta sección es solo para la cuenta administradora.</p>

  return (
    <section className="admin-panel">
      <p className="etiqueta">Administración</p>
      <h2>Administrar productos</h2>
      <p className="auth-intro">Sesión de administrador: {usuario.email}</p>
      {estado.error && <p className="estado estado-error" role="alert">{estado.error}</p>}
      {aviso && <p className="admin-aviso" role="status">{aviso}</p>}
      <ProductForm alCrear={crear} guardando={guardando} />
      {estado.cargando
        ? <p role="status">Cargando productos…</p>
        : <ProductList productos={estado.productos} alEliminar={eliminar} eliminandoId={eliminandoId} />}
      <button className="boton boton-secundario" type="button" onClick={recargarProductos}>Actualizar lista</button>
    </section>
  )
}

export default AdminPage
