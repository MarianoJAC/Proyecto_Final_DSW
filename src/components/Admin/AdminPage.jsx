import { useEffect, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { crearProductoAdmin, eliminarProductoAdmin, listarProductosAdmin } from '../../services/adminProducts'
import ProductForm from './ProductForm'
import ProductList from './ProductList'

function extraerCategorias(productos) {
  return [...new Set(productos.map((producto) => producto.categoria?.trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'es'))
}

function AdminPage() {
  const { esAdmin, cargandoPerfil, usuario } = useAuth()
  const [estado, setEstado] = useState({ productos: [], cargando: true, error: '' })
  const [categorias, setCategorias] = useState([])
  const [guardando, setGuardando] = useState(false)
  const [eliminandoId, setEliminandoId] = useState(null)
  const [aviso, setAviso] = useState('')
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    if (cargandoPerfil || !esAdmin) return undefined

    let activo = true
    listarProductosAdmin()
      .then((productos) => {
        if (!activo) return
        setEstado({ productos, cargando: false, error: '' })
        setCategorias(extraerCategorias(productos))
      })
      .catch((errorCarga) => {
        if (!activo) return
        setEstado((actual) => ({
          ...actual,
          cargando: false,
          error: errorCarga.message || 'No se pudieron cargar los productos.',
        }))
      })

    return () => { activo = false }
  }, [cargandoPerfil, esAdmin, recarga])

  const recargarProductos = async () => {
    setEstado((actual) => ({ ...actual, cargando: true, error: '' }))
    try {
      const productos = await listarProductosAdmin()
      setEstado({ productos, cargando: false, error: '' })
      setCategorias(extraerCategorias(productos))
    } catch (errorCarga) {
      setEstado((actual) => ({
        ...actual,
        cargando: false,
        error: errorCarga.message || 'No se pudieron cargar los productos.',
      }))
    }
  }

  const crear = async ({ producto, imagen }) => {
    setGuardando(true)
    setEstado((actual) => ({ ...actual, error: '' }))
    setAviso('')
    try {
      await crearProductoAdmin({ producto, imagen })
      setAviso('Producto agregado al catálogo.')
      setRecarga((actual) => actual + 1)
    } catch (errorCreacion) {
      setEstado((actual) => ({
        ...actual,
        error: errorCreacion.message || 'No se pudo crear el producto.',
      }))
      throw errorCreacion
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
      await eliminarProductoAdmin(producto)
      const productos = estado.productos.filter((item) => item.id !== producto.id)
      setEstado((actual) => ({ ...actual, productos }))
      setCategorias(extraerCategorias(productos))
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
  if (!esAdmin) return <p className="estado estado-error" role="alert">Esta sección es solo para usuarios autenticados.</p>

  return (
    <section className="admin-panel">
      <p className="etiqueta">Administración</p>
      <h2>Administrar productos</h2>
      <p className="auth-intro">Sesión: {usuario.email}</p>
      {estado.error && <p className="estado estado-error" role="alert">{estado.error}</p>}
      {aviso && <p className="admin-aviso" role="status">{aviso}</p>}
      <ProductForm alCrear={crear} guardando={guardando} categorias={categorias} />
      {estado.cargando
        ? <p role="status">Cargando productos…</p>
        : <ProductList productos={estado.productos} alEliminar={eliminar} eliminandoId={eliminandoId} />}
      <button className="boton boton-secundario" type="button" onClick={recargarProductos}>Actualizar lista</button>
    </section>
  )
}

export default AdminPage
