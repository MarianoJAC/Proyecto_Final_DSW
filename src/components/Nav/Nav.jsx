import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../../context/useCart'
import { useAuth } from '../../context/useAuth'
import { cerrarSesion } from '../../services/auth'
import { guardarCarrito } from '../../services/cart'

function Nav() {
  const { items, totalUnidades } = useCart()
  const { usuario } = useAuth()

  const manejarCierreSesion = async () => {
    if (!usuario) return

    try {
      await guardarCarrito(usuario.uid, items)
    } catch (error) {
      console.error('No se pudo guardar el carrito antes de cerrar sesión:', error)
    }

    try {
      await cerrarSesion()
    } catch (error) {
      console.error('No se pudo cerrar la sesión:', error)
    }
  }

  return (
    <nav className="navegacion" aria-label="Navegación principal">
      <NavLink to="/" end>Inicio</NavLink>
      <NavLink to="/productos">Productos</NavLink>
      <NavLink to="/carrito" className="enlace-carrito">
        Carrito
        {usuario && totalUnidades > 0 && <span className="contador-carrito">{totalUnidades}</span>}
      </NavLink>
      {usuario ? (
        <>
          <span className="navegacion-usuario">{usuario.displayName || usuario.email}</span>
          <button className="navegacion-boton" type="button" onClick={manejarCierreSesion}>Cerrar sesión</button>
        </>
      ) : (
        <Link className="navegacion-login" to="/login">Login / Registro</Link>
      )}
    </nav>
  )
}

export default Nav
