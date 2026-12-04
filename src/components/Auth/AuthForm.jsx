import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { iniciarSesion, registrarUsuario } from '../../services/auth'
import { validarRegistro } from './validateRegistration'

const FORMULARIO_VACIO = {
  nombre: '',
  apellido: '',
  email: '',
  password: '',
  confirmarPassword: '',
}

function mensajeError(error) {
  const mensajes = {
    'auth/email-already-in-use': 'Ese correo ya tiene una cuenta.',
    'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
    'auth/invalid-email': 'El correo usado para iniciar sesión no tiene un formato válido.',
    'auth/weak-password': 'La contraseña no cumple los requisitos de Firebase.',
  }
  return mensajes[error.code] || error.message || 'No se pudo completar la operación.'
}

function AuthForm() {
  const { errorSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [modo, setModo] = useState('registro')
  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [errorOperacion, setErrorOperacion] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo)
    setErrores({})
    setErrorOperacion('')
  }

  const manejarCambio = (evento) => {
    const { name, value } = evento.target
    setDatos((actuales) => ({ ...actuales, [name]: value }))
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setErrorOperacion('')

    if (modo === 'registro') {
      const validacion = validarRegistro(datos)
      setErrores(validacion)
      if (Object.keys(validacion).length) return
    } else {
      setErrores({})
      if (!datos.email.trim() || !datos.password) {
        setErrores({ email: !datos.email.trim() ? 'Ingresá tu correo.' : '', password: !datos.password ? 'Ingresá tu contraseña.' : '' })
        return
      }
    }

    try {
      setEnviando(true)
      if (modo === 'registro') {
        await registrarUsuario({
          nombre: datos.nombre.trim(),
          apellido: datos.apellido.trim(),
          email: datos.email.trim().toLowerCase(),
          password: datos.password,
        })
      } else {
        await iniciarSesion(datos.email.trim().toLowerCase(), datos.password)
      }
      const destino = location.state?.from?.pathname || '/carrito'
      navigate(destino, { replace: true })
    } catch (error) {
      setErrorOperacion(mensajeError(error))
    } finally {
      setEnviando(false)
    }
  }

  if (errorSesion) {
    return <p className="estado estado-error" role="alert">{errorSesion}</p>
  }

  return (
    <section className="auth-seccion">
      <p className="etiqueta">Cuenta de usuario</p>
      <h2>{modo === 'registro' ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
      <p className="auth-intro">
        {modo === 'registro'
          ? 'Registrate para guardar tu carrito y retomarlo cuando vuelvas.'
          : 'Ingresá con tu correo y contraseña para recuperar tu carrito. La cuenta administrativa también puede usar su identificador configurado.'}
      </p>

      {errorOperacion && <p className="estado estado-error" role="alert">{errorOperacion}</p>}

      <form className="auth-formulario" onSubmit={manejarEnvio} noValidate>
        {modo === 'registro' && (
          <>
            <div className="campo">
              <label htmlFor="auth-nombre">Nombre</label>
              <input id="auth-nombre" name="nombre" autoComplete="given-name" value={datos.nombre} onChange={manejarCambio} aria-invalid={Boolean(errores.nombre)} />
              {errores.nombre && <span className="campo-error">{errores.nombre}</span>}
            </div>
            <div className="campo">
              <label htmlFor="auth-apellido">Apellido</label>
              <input id="auth-apellido" name="apellido" autoComplete="family-name" value={datos.apellido} onChange={manejarCambio} aria-invalid={Boolean(errores.apellido)} />
              {errores.apellido && <span className="campo-error">{errores.apellido}</span>}
            </div>
          </>
        )}
        <div className="campo">
          <label htmlFor="auth-email">{modo === 'registro' ? 'Correo electrónico' : 'Correo o usuario admin'}</label>
          <input id="auth-email" name="email" type={modo === 'registro' ? 'email' : 'text'} autoComplete="username" placeholder={modo === 'registro' ? undefined : 'Correo o admin'} value={datos.email} onChange={manejarCambio} aria-invalid={Boolean(errores.email)} />
          {errores.email && <span className="campo-error">{errores.email}</span>}
        </div>
        <div className="campo">
          <label htmlFor="auth-password">Contraseña</label>
          <input id="auth-password" name="password" type="password" autoComplete={modo === 'registro' ? 'new-password' : 'current-password'} value={datos.password} onChange={manejarCambio} aria-invalid={Boolean(errores.password)} />
          {modo === 'registro' && <small className="auth-ayuda">Mínimo 8 caracteres, una mayúscula, un número y un carácter especial.</small>}
          {errores.password && <span className="campo-error">{errores.password}</span>}
        </div>
        {modo === 'registro' && (
          <div className="campo">
            <label htmlFor="auth-confirmar">Repetir contraseña</label>
            <input id="auth-confirmar" name="confirmarPassword" type="password" autoComplete="new-password" value={datos.confirmarPassword} onChange={manejarCambio} aria-invalid={Boolean(errores.confirmarPassword)} />
            {errores.confirmarPassword && <span className="campo-error">{errores.confirmarPassword}</span>}
          </div>
        )}
        <button className="boton boton-primario boton-ancho" type="submit" disabled={enviando}>
          {enviando ? 'Procesando…' : modo === 'registro' ? 'Crear cuenta' : 'Iniciar sesión'}
        </button>
      </form>

      <p className="auth-cambio">
        {modo === 'registro' ? '¿Ya tenés cuenta?' : '¿Todavía no tenés cuenta?'}{' '}
        <button className="auth-enlace" type="button" onClick={() => cambiarModo(modo === 'registro' ? 'login' : 'registro')}>
          {modo === 'registro' ? 'Iniciá sesión' : 'Registrate'}
        </button>
      </p>
    </section>
  )
}

export default AuthForm
