import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { useAuth } from '../../context/useAuth'
import { db } from '../../lib/firebase'

function AccountDetails() {
  const { usuario } = useAuth()
  const [resultado, setResultado] = useState({ uid: null, perfil: null, error: '' })

  useEffect(() => {
    let activo = true

    getDoc(doc(db, 'users', usuario.uid))
      .then((snapshot) => {
        if (activo) {
          setResultado({
            uid: usuario.uid,
            perfil: snapshot.exists() ? snapshot.data() : null,
            error: '',
          })
        }
      })
      .catch((errorLectura) => {
        if (activo) {
          setResultado({
            uid: usuario.uid,
            perfil: null,
            error: errorLectura.message || 'No se pudieron cargar los datos de la cuenta.',
          })
        }
      })

    return () => { activo = false }
  }, [usuario])

  const resultadoActual = resultado.uid === usuario.uid ? resultado : null
  if (resultadoActual?.error) {
    return <p className="estado estado-error" role="alert">{resultadoActual.error}</p>
  }

  const perfil = resultadoActual?.perfil
  const nombre = perfil?.nombre || usuario?.displayName?.split(' ')[0] || '—'
  const apellido = perfil?.apellido || usuario?.displayName?.split(' ').slice(1).join(' ') || '—'

  return (
    <section className="cuenta-panel">
      <p className="etiqueta">Mi cuenta</p>
      <h2>Detalles de la cuenta</h2>
      {!resultadoActual && <p role="status">Cargando datos de la cuenta…</p>}
      <dl className="cuenta-datos">
        <div><dt>Nombre</dt><dd>{nombre}</dd></div>
        <div><dt>Apellido</dt><dd>{apellido}</dd></div>
        <div><dt>Correo electrónico</dt><dd>{perfil?.email || usuario?.email}</dd></div>
        <div><dt>UID de usuario</dt><dd>{usuario?.uid}</dd></div>
      </dl>
    </section>
  )
}

export default AccountDetails
