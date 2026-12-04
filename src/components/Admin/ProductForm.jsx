import { useState } from 'react'

const FORMULARIO_INICIAL = {
  nombre: '',
  descripcion: '',
  precio: '',
  categoria: '',
  nuevaCategoria: '',
  icono: '',
  stock: '',
}

const CATEGORIA_NUEVA = '__nueva_categoria__'

function ProductForm({ alCrear, guardando, categorias = [] }) {
  const [datos, setDatos] = useState(FORMULARIO_INICIAL)
  const [imagen, setImagen] = useState(null)
  const [error, setError] = useState('')

  const manejarCambio = (evento) => {
    const { name, value } = evento.target
    setDatos((actuales) => ({ ...actuales, [name]: value }))
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')

    const categoria = (datos.categoria === CATEGORIA_NUEVA
      ? datos.nuevaCategoria
      : datos.categoria).trim()

    if (!datos.nombre.trim() || !datos.descripcion.trim() || !categoria) {
      setError('Completá nombre, descripción y categoría.')
      return
    }
    if (!Number.isFinite(Number(datos.precio)) || datos.precio === '' || Number(datos.precio) < 0) {
      setError('El precio debe ser un número igual o mayor a cero.')
      return
    }
    if (!Number.isInteger(Number(datos.stock)) || datos.stock === '' || Number(datos.stock) < 0) {
      setError('El stock debe ser un número entero igual o mayor a cero.')
      return
    }
    if (imagen && (!['image/jpeg', 'image/png', 'image/webp'].includes(imagen.type) || imagen.size > 5 * 1024 * 1024)) {
      setError('La imagen debe ser JPG, PNG o WebP y pesar como máximo 5 MB.')
      return
    }

    try {
      await alCrear({
        producto: {
          nombre: datos.nombre.trim(),
          descripcion: datos.descripcion.trim(),
          precio: Number(datos.precio),
          categoria,
          icono: datos.icono.trim() || '🛍️',
          stock: Number(datos.stock),
        },
        imagen,
      })
      setDatos(FORMULARIO_INICIAL)
      setImagen(null)
      evento.target.reset()
    } catch (errorCreacion) {
      setError(errorCreacion.message || 'No se pudo crear el producto. Revisá la conexión y los permisos de Firebase.')
    }
  }

  return (
    <form className="admin-formulario" onSubmit={manejarEnvio}>
      <h3>Agregar producto</h3>
      <div className="campo">
        <label htmlFor="producto-nombre">Nombre</label>
        <input id="producto-nombre" name="nombre" value={datos.nombre} onChange={manejarCambio} required maxLength="100" />
      </div>
      <div className="campo">
        <label htmlFor="producto-descripcion">Descripción</label>
        <textarea id="producto-descripcion" name="descripcion" rows="3" value={datos.descripcion} onChange={manejarCambio} required maxLength="1000" />
      </div>
      <div className="admin-campos-doble">
        <div className="campo">
          <label htmlFor="producto-precio">Precio (ARS)</label>
          <input id="producto-precio" name="precio" type="number" min="0" step="1" value={datos.precio} onChange={manejarCambio} required />
        </div>
        <div className="campo">
          <label htmlFor="producto-categoria">Categoría</label>
          <select id="producto-categoria" name="categoria" value={datos.categoria} onChange={manejarCambio} required>
            <option value="" disabled>Elegí una categoría</option>
            {categorias.map((categoriaExistente) => (
              <option key={categoriaExistente} value={categoriaExistente}>{categoriaExistente}</option>
            ))}
            <option value={CATEGORIA_NUEVA}>+ Crear nueva categoría</option>
          </select>
        </div>
      </div>
      {datos.categoria === CATEGORIA_NUEVA && (
        <div className="campo">
          <label htmlFor="producto-nueva-categoria">Nombre de la nueva categoría</label>
          <input id="producto-nueva-categoria" name="nuevaCategoria" value={datos.nuevaCategoria} onChange={manejarCambio} required maxLength="60" />
          <small className="auth-ayuda">Se guardará como texto en este producto y aparecerá en el desplegable al recargar.</small>
        </div>
      )}
      <div className="admin-campos-doble">
        <div className="campo">
          <label htmlFor="producto-stock">Stock</label>
          <input id="producto-stock" name="stock" type="number" min="0" step="1" value={datos.stock} onChange={manejarCambio} required />
        </div>
        <div className="campo">
          <label htmlFor="producto-icono">Ícono (opcional)</label>
          <input id="producto-icono" name="icono" value={datos.icono} onChange={manejarCambio} maxLength="8" placeholder="📦" />
        </div>
      </div>
      <div className="campo">
        <label htmlFor="producto-imagen">Imagen del producto (opcional)</label>
        <input id="producto-imagen" type="file" accept="image/jpeg,image/png,image/webp" onChange={(evento) => setImagen(evento.target.files?.[0] || null)} />
        <small className="auth-ayuda">Si agregás imagen: JPG, PNG o WebP, máximo 5 MB.</small>
      </div>
      {error && <p className="campo-error" role="alert">{error}</p>}
      <button className="boton boton-primario" type="submit" disabled={guardando}>
        {guardando ? 'Guardando…' : 'Crear producto'}
      </button>
    </form>
  )
}

export default ProductForm
