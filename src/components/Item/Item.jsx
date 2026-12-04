import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/useCart'
import { formatearPrecio } from '../../data/products'

function Item({ producto }) {
  const { agregarProducto } = useCart()
  const [cantidad, setCantidad] = useState(1)
  const [esFavorito, setEsFavorito] = useState(false)

  return (
    <article className="producto">
      <div className="producto-imagen" aria-hidden="true">
        {producto.imagenUrl
          ? <img className="producto-imagen-foto" src={producto.imagenUrl} alt="" />
          : producto.icono}
      </div>
      <div className="producto-cuerpo">
        <p className="producto-categoria">{producto.categoria}</p>
        <h3>
          <Link to={`/productos/${producto.id}`}>{producto.nombre}</Link>
        </h3>
        <p className="producto-descripcion">{producto.descripcion}</p>
        <p className="producto-precio">{formatearPrecio(producto.precio)}</p>
        <div className="producto-acciones">
          <div className="cantidad cantidad-producto" aria-label={`Cantidad de ${producto.nombre}`}>
            <button
              type="button"
              onClick={() => setCantidad((valor) => Math.max(1, valor - 1))}
              aria-label={`Disminuir cantidad de ${producto.nombre}`}
            >
              −
            </button>
            <span aria-live="polite">{cantidad}</span>
            <button
              type="button"
              onClick={() => setCantidad((valor) => valor + 1)}
              aria-label={`Aumentar cantidad de ${producto.nombre}`}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className={`boton-estrella ${esFavorito ? 'activa' : ''}`}
            onClick={() => setEsFavorito((valor) => !valor)}
            aria-pressed={esFavorito}
            aria-label={
              esFavorito ? 'Quitar de favoritos' : 'Marcar como favorito'
            }
            title={esFavorito ? 'Quitar de favoritos' : 'Marcar como favorito'}
          >
            {esFavorito ? '★' : '☆'}
          </button>
          <button
            type="button"
            className="boton boton-primario"
            onClick={() => agregarProducto(producto, cantidad)}
          >
            Agregar al carrito
          </button>
        </div>
      </div>
    </article>
  )
}

export default Item
