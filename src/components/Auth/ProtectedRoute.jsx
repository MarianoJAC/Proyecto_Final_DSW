import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

function ProtectedRoute({ children }) {
  const { usuario, cargandoSesion } = useAuth()
  const location = useLocation()

  if (cargandoSesion) {
    return <p className="estado" role="status">Comprobando sesión…</p>
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
