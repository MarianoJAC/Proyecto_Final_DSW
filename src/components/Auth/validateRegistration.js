const REQUISITOS_PASSWORD = [
  { regla: /[A-Z]/, mensaje: 'Debe incluir al menos una mayúscula.' },
  { regla: /\d/, mensaje: 'Debe incluir al menos un número.' },
  { regla: /[^A-Za-z0-9]/, mensaje: 'Debe incluir al menos un carácter especial.' },
]

export function validarRegistro(datos) {
  const errores = {}

  if (!datos.nombre.trim()) errores.nombre = 'Ingresá tu nombre.'
  if (!datos.apellido.trim()) errores.apellido = 'Ingresá tu apellido.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email.trim())) {
    errores.email = 'Ingresá un correo válido.'
  }

  const requisitosPendientes = REQUISITOS_PASSWORD.filter(
    ({ regla }) => !regla.test(datos.password),
  ).map(({ mensaje }) => mensaje)

  if (datos.password.length < 8) {
    requisitosPendientes.unshift('Debe tener al menos 8 caracteres.')
  }
  if (requisitosPendientes.length) {
    errores.password = requisitosPendientes.join(' ')
  }
  if (datos.password !== datos.confirmarPassword) {
    errores.confirmarPassword = 'Las contraseñas no coinciden.'
  }

  return errores
}
