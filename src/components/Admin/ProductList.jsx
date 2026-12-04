import { formatearPrecio } from '../../data/products'

function ProductList({ productos, alEliminar, eliminandoId }) {
  return (
    <section className="admin-lista">
      <h3>Productos actuales ({productos.length})</h3>
      {productos.length === 0 ? (
        <p>No hay productos cargados en Firestore.</p>
      ) : (
        <ul>
          {productos.map((producto) => (
            <li className="admin-producto" key={producto.id}>
              {producto.imagenUrl ? (
                <img src={producto.imagenUrl} alt={producto.nombre} />
              ) : (
                <span className="admin-producto-icono" aria-hidden="true">{producto.icono || '🛍️'}</span>
              )}
              <div className="admin-producto-info">
                <strong>{producto.nombre}</strong>
                <span>{producto.categoria} · {formatearPrecio(producto.precio)} · Stock: {producto.stock}</span>
              </div>
              <button
                className="boton-texto admin-eliminar"
                type="button"
                onClick={() => alEliminar(producto)}
                disabled={eliminandoId === producto.id}
              >
                {eliminandoId === producto.id ? 'Eliminando…' : 'Quitar'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ProductList
