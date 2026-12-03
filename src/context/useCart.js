import { useContext } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CartContext } from './cartContext'
import { useAuth } from './useAuth'
import { CLAVE_PRODUCTO_PENDIENTE } from './pendingCart'

export function useCart() {
  const contexto = useContext(CartContext)
  if (!contexto) {
    throw new Error('useCart debe usarse dentro de CartProvider')
  }

  const { usuario, cargandoSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const agregarProducto = (producto, cantidad = 1) => {
    if (!usuario) {
      sessionStorage.setItem(
        CLAVE_PRODUCTO_PENDIENTE,
        JSON.stringify({ producto, cantidad }),
      )
      navigate('/login', { state: { from: location } })
      return
    }

    contexto.agregarProducto(producto, cantidad)
  }

  return { ...contexto, agregarProducto, usuario, cargandoSesion }
}
