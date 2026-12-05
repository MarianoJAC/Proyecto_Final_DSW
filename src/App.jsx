import { useEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/useAuth'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'
import ItemListContainer from './components/ItemListContainer/ItemListContainer'
import ItemDetailContainer from './components/ItemDetailContainer/ItemDetailContainer'
import CartView from './components/Cart/CartView'
import FormContainer from './components/Form/FormContainer'
import AuthPage from './components/Auth/AuthPage'
import ProtectedRoute from './components/Auth/ProtectedRoute'
import AccountPage from './components/Account/AccountPage'
import OrderHistoryPage from './components/Orders/OrderHistoryPage'
import AdminPage from './components/Admin/AdminPage'
import { useCart } from './context/useCart'
import CartToast from './components/Cart/CartToast'
import './App.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function PaginaNoEncontrada() {
  return (
    <div className="estado">
      <span className="estado-icono" aria-hidden="true">🔎</span>
      <h2>Página no encontrada</h2>
      <p>La página que buscás no existe.</p>
      <Link className="boton boton-primario" to="/">Volver al inicio</Link>
    </div>
  )
}

function RutaPedido() {
  const { usuario, cargandoSesion } = useAuth()
  if (cargandoSesion) return <p className="estado" role="status">Comprobando sesión…</p>
  if (!usuario) return <Navigate to="/login" replace state={{ from: { pathname: '/pedido' } }} />
  return <FormContainer />
}

function RutaAdmin() {
  const { usuario, esAdmin, cargandoSesion, cargandoPerfil } = useAuth()
  if (cargandoSesion || (usuario && cargandoPerfil)) {
    return <p className="estado" role="status">Verificando permisos…</p>
  }
  if (!usuario) return <Navigate to="/login" replace state={{ from: { pathname: '/admin' } }} />
  if (!esAdmin) return <p className="estado estado-error" role="alert">El panel está reservado para la cuenta administradora.</p>
  return <AdminPage />
}

function App() {
  const { mostrarAvisoAgregado } = useCart()

  return (
    <div className="app">
      <Header />
      <CartToast visible={mostrarAvisoAgregado} />
      <ScrollToTop />
      <main className="contenido">
        <Routes>
          <Route path="/" element={<ItemListContainer />} />
          <Route path="/productos" element={<ItemListContainer />} />
          <Route path="/productos/:id" element={<ItemDetailContainer />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/carrito" element={<ProtectedRoute><CartView /></ProtectedRoute>} />
          <Route path="/cuenta" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
          <Route path="/pedidos" element={<ProtectedRoute><OrderHistoryPage /></ProtectedRoute>} />
          <Route path="/admin" element={<RutaAdmin />} />
          <Route path="/pedido" element={<RutaPedido />} />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
