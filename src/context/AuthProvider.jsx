import { useEffect, useState } from 'react'
import { AuthContext } from './authContext'
import { isFirebaseConfigured } from '../lib/firebase'
import { observarSesion } from '../services/auth'

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined

    return observarSesion((sesion) => {
      setUsuario(sesion)
      setCargandoSesion(false)
    })
  }, [])

  const valor = { usuario, cargandoSesion, errorSesion: '' }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
