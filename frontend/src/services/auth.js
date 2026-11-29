import { apiFetch } from '../api.js'
import { getErrorMessage } from '../components/ui/errorMessages.js'

export function iniciarSesion({ email, password }) {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    skipInterceptor: true,
  })
}

export function mensajeErrorAuth(error) {
  switch (error?.message) {
    case 'Invalid credentials':
      return 'Correo o contraseña incorrectos.'
    case 'Validation failed':
      return 'Revisa los datos: escribe un correo válido y tu contraseña.'
    default:
      return getErrorMessage(error)
  }
}
