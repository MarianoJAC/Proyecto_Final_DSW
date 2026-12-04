import { useEffect, useState } from 'react'
import { formatearPrecio } from '../../data/products'
import { useAuth } from '../../context/useAuth'
import { obtenerPedidosUsuario } from '../../services/orders'

function formatearFecha(fecha) {
  if (!fecha) return 'Fecha no disponible'
  const valor = typeof fecha.toDate === 'function' ? fecha.toDate() : new Date(fecha)
  return Number.isNaN(valor.getTime()) ? 'Fecha no disponible' : valor.toLocaleString('es-AR')
}

function OrderHistory() {
  const { usuario } = useAuth()
  const [resultado, setResultado] = useState({ uid: null, pedidos: [], cargando: true, error: '' })

  useEffect(() => {
    let activo = true

    obtenerPedidosUsuario(usuario.uid)
      .then((pedidos) => {
        if (activo) setResultado({ uid: usuario.uid, pedidos, cargando: false, error: '' })
      })
      .catch((errorLectura) => {
        if (activo) {
          setResultado({
            uid: usuario.uid,
            pedidos: [],
            cargando: false,
            error: errorLectura.message || 'No se pudo cargar el historial de pedidos.',
          })
        }
      })

    return () => { activo = false }
  }, [usuario])

  const resultadoActual = resultado.uid === usuario.uid ? resultado : null
  const cargando = !resultadoActual || resultadoActual.cargando
  const error = resultadoActual?.error
  const pedidos = resultadoActual?.pedidos || []

  return (
    <section className="historial-panel">
      <p className="etiqueta">Mi cuenta</p>
      <h2>Historial de pedidos</h2>
      {cargando && <p className="estado" role="status">Cargando pedidos…</p>}
      {error && <p className="estado estado-error" role="alert">{error}</p>}
      {!cargando && !error && pedidos.length === 0 && (
        <div className="estado"><h3>Todavía no hay pedidos</h3><p>Cuando completes un pedido, aparecerá acá con sus artículos.</p></div>
      )}
      {!cargando && !error && pedidos.map((pedido) => (
        <article className="pedido-historico" key={pedido.id}>
          <header className="pedido-historico-encabezado">
            <div>
              <h3>Pedido #{pedido.id}</h3>
              <p>{formatearFecha(pedido.fecha)}</p>
            </div>
            <span className="pedido-estado">{pedido.estado || 'pendiente'}</span>
          </header>
          <ul className="pedido-historico-items">
            {(pedido.items || []).map((item, index) => (
              <li key={`${pedido.id}-${item.id || index}`}>
                <span>{item.icono} {item.nombre} × {item.cantidad}</span>
                <strong>{formatearPrecio((item.precio || 0) * (item.cantidad || 0))}</strong>
              </li>
            ))}
          </ul>
          <p className="pedido-historico-total">Total: <strong>{formatearPrecio(pedido.total || 0)}</strong></p>
        </article>
      ))}
    </section>
  )
}

export default OrderHistory
