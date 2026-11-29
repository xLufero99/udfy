import { apiFetch } from '../api.js'
import { getErrorMessage } from '../components/ui/errorMessages.js'

export function registrarOyente({ email, password, nombre, pais, edad }) {
  return apiFetch('/auth/registro/oyente', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      nombre: nombre.trim(),
      pais: pais.trim(),
      edad: Number(edad),
    }),
    skipInterceptor: true, // el formulario muestra sus propios errores
  })
}

/** Convierte un error del registro en un texto para el usuario. */
export function mensajeErrorRegistro(error) {
  if (error?.message === 'Email already exists') return 'Ya existe una cuenta con ese correo.'
  if (error?.message === 'Validation failed') {
    return 'El servidor rechazó los datos. Revisa los campos.'
  }
  return getErrorMessage(error)
}