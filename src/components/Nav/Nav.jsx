import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../../context/useCart'
import { useAuth } from '../../context/useAuth'
import { cerrarSesion } from '../../services/auth'
import { guardarCarrito } from '../../services/cart'

function Nav() {
  const { items, totalUnidades } = useCart()
  const { usuario, perfil } = useAuth()
  const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false)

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
          <div className="menu-usuario">
            <button
              className="navegacion-usuario"
              type="button"
              aria-expanded={menuUsuarioAbierto}
              aria-haspopup="true"
              onClick={() => setMenuUsuarioAbierto((abierto) => !abierto)}
            >
              {usuario.displayName || usuario.email} <span aria-hidden="true">▾</span>
            </button>
            {menuUsuarioAbierto && (
              <div className="menu-usuario-opciones">
                {perfil?.rol === 'admin' && <Link to="/admin" onClick={() => setMenuUsuarioAbierto(false)}>Administrar productos</Link>}
                <Link to="/cuenta" onClick={() => setMenuUsuarioAbierto(false)}>Detalles de la cuenta</Link>
                <Link to="/pedidos" onClick={() => setMenuUsuarioAbierto(false)}>Historial de pedidos</Link>
                <button className="navegacion-boton" type="button" onClick={manejarCierreSesion}>Cerrar sesión</button>
              </div>
            )}
          </div>
        </>
      ) : (
        <Link className="navegacion-login" to="/login">Login / Registro</Link>
      )}
    </nav>
  )
}

export default Nav
