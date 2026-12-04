import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { AuthContext } from './authContext'
import { db, isFirebaseConfigured } from '../lib/firebase'
import { observarSesion } from '../services/auth'

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase()

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(isFirebaseConfigured)
  const [cargandoPerfil, setCargandoPerfil] = useState(false)
  const [errorPerfil, setErrorPerfil] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined

    return observarSesion((sesion) => {
      setUsuario(sesion)
      setPerfil(null)
      setErrorPerfil('')
      setCargandoSesion(false)
      setCargandoPerfil(Boolean(sesion))

      if (!sesion || !db) return

      Promise.all([
        getDoc(doc(db, 'users', sesion.uid)),
        getDoc(doc(db, 'admins', sesion.uid)),
      ])
        .then(([perfilSnapshot, adminSnapshot]) => {
          const datos = perfilSnapshot.exists() ? perfilSnapshot.data() : null
          const correoAdmin = Boolean(
            ADMIN_EMAIL && sesion.email?.toLowerCase() === ADMIN_EMAIL,
          )
          const adminHabilitado = adminSnapshot.exists()
            && adminSnapshot.data().enabled === true
            && adminSnapshot.data().email?.toLowerCase() === sesion.email?.toLowerCase()
          setPerfil({
            ...(datos || {}),
            rol: correoAdmin && adminHabilitado ? 'admin' : 'usuario',
          })
        })
        .catch((error) => setErrorPerfil(error.message || 'No se pudo cargar el perfil.'))
        .finally(() => setCargandoPerfil(false))
    })
  }, [])

  const valor = {
    usuario,
    perfil,
    esAdmin: perfil?.rol === 'admin',
    cargandoSesion,
    cargandoPerfil,
    errorPerfil,
    errorSesion: '',
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
