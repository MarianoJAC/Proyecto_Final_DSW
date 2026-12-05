import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from './useAuth'
import { CartContext } from './cartContext'
import { cargarCarrito, guardarCarrito } from '../services/cart'
import { CLAVE_PRODUCTO_PENDIENTE } from './pendingCart'

function aplicarProductoPendiente(items) {
  const pendiente = sessionStorage.getItem(CLAVE_PRODUCTO_PENDIENTE)
  if (!pendiente) return items

  try {
    const { producto, cantidad } = JSON.parse(pendiente)
    if (!producto?.id || !Number.isInteger(cantidad) || cantidad < 1) {
      sessionStorage.removeItem(CLAVE_PRODUCTO_PENDIENTE)
      return items
    }

    const existente = items.find((item) => item.id === producto.id)
    const actualizados = existente
      ? items.map((item) => item.id === producto.id
        ? { ...item, cantidad: item.cantidad + cantidad }
        : item)
      : [...items, {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        icono: producto.icono,
        cantidad,
      }]
    sessionStorage.removeItem(CLAVE_PRODUCTO_PENDIENTE)
    return actualizados
  } catch {
    sessionStorage.removeItem(CLAVE_PRODUCTO_PENDIENTE)
    return items
  }
}

export function CartProvider({ children }) {
  const { usuario, cargandoSesion } = useAuth()
  const [estado, setEstado] = useState({ uid: null, items: [], cargando: false, error: '' })
  const [mostrarAvisoAgregado, setMostrarAvisoAgregado] = useState(false)
  const temporizadorAviso = useRef(null)

  useEffect(() => () => window.clearTimeout(temporizadorAviso.current), [])
  const uid = usuario?.uid ?? null
  const datosListos = Boolean(uid && estado.uid === uid && !estado.cargando && !estado.error)
  const items = useMemo(() => datosListos ? estado.items : [], [datosListos, estado.items])
  const cargandoCarrito = Boolean(uid && (estado.uid !== uid || estado.cargando))
  const errorCarrito = uid && estado.uid === uid ? estado.error : ''

  useEffect(() => {
    if (!uid || cargandoSesion) return undefined

    let activo = true
    cargarCarrito(uid)
      .then((carrito) => {
        if (!activo) return
        setEstado({
          uid,
          items: aplicarProductoPendiente(carrito),
          cargando: false,
          error: '',
        })
      })
      .catch((error) => {
        if (!activo) return
        setEstado({
          uid,
          items: [],
          cargando: false,
          error: error.message || 'No se pudo cargar el carrito.',
        })
      })

    return () => { activo = false }
  }, [uid, cargandoSesion])

  useEffect(() => {
    if (!datosListos || !uid) return undefined

    const temporizador = window.setTimeout(() => {
      guardarCarrito(uid, items).catch((error) => {
        setEstado((actual) => actual.uid === uid
          ? { ...actual, error: error.message || 'No se pudo guardar el carrito.' }
          : actual)
      })
    }, 250)

    return () => window.clearTimeout(temporizador)
  }, [items, uid, datosListos])

  const agregarProducto = useCallback((producto, cantidad = 1) => {
    if (!datosListos) return
    setEstado((actual) => {
      if (actual.uid !== uid) return actual
      const existente = actual.items.find((item) => item.id === producto.id)
      const nuevosItems = existente
        ? actual.items.map((item) => item.id === producto.id
          ? { ...item, cantidad: item.cantidad + cantidad }
          : item)
        : [...actual.items, {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          icono: producto.icono,
          cantidad,
        }]
      return { ...actual, items: nuevosItems }
    })
    setMostrarAvisoAgregado(true)
    window.clearTimeout(temporizadorAviso.current)
    temporizadorAviso.current = window.setTimeout(() => {
      setMostrarAvisoAgregado(false)
    }, 1000)
  }, [datosListos, uid])

  const quitarProducto = useCallback((id) => {
    setEstado((actual) => actual.uid === uid
      ? { ...actual, items: actual.items.filter((item) => item.id !== id) }
      : actual)
  }, [uid])

  const cambiarCantidad = useCallback((id, cantidad) => {
    if (cantidad < 1) {
      quitarProducto(id)
      return
    }
    setEstado((actual) => actual.uid === uid
      ? {
        ...actual,
        items: actual.items.map((item) => item.id === id ? { ...item, cantidad } : item),
      }
      : actual)
  }, [quitarProducto, uid])

  const vaciarCarrito = useCallback(() => {
    setEstado((actual) => actual.uid === uid ? { ...actual, items: [] } : actual)
  }, [uid])

  const totalUnidades = items.reduce((total, item) => total + item.cantidad, 0)
  const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  const valor = useMemo(() => ({
    items,
    totalUnidades,
    total,
    cargandoCarrito,
    errorCarrito,
    agregarProducto,
    quitarProducto,
    cambiarCantidad,
    vaciarCarrito,
    mostrarAvisoAgregado,
  }), [items, totalUnidades, total, cargandoCarrito, errorCarrito, agregarProducto, quitarProducto, cambiarCantidad, vaciarCarrito, mostrarAvisoAgregado])

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>
}
