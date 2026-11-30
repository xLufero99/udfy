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

export function registrarArtista({ email, password, nombre, pais, edad, idGenero }) {
  return apiFetch('/auth/registro/artista', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      nombre: nombre.trim(),
      pais: pais.trim(),
      edad: Number(edad),
      idGenero: Number(idGenero),
    }),
    skipInterceptor: true,
  })
}

/**
 * GET /api/generos SIN token → GeneroResponse[] ({ idGenero, nombre }).
 * El backend exige sesión para este endpoint, así que un visitante recibe 401.
 * El formulario de artista lo prevé (ver RegistroArtistaPage).
 */
export function listarGenerosPublicos() {
  return apiFetch('/generos', { skipInterceptor: true })
}

/** Convierte un error del registro en un texto para el usuario. */
export function mensajeErrorRegistro(error) {
  if (error?.message === 'Email already exists') return 'Ya existe una cuenta con ese correo.'
  if (error?.message === 'Validation failed') {
    return 'El servidor rechazó los datos. Revisa los campos.'
  }
  if (error?.message === 'No se puede completar la operación porque hay registros relacionados') {
    return 'El género elegido no existe. Revisa el ID.'
  }
  return getErrorMessage(error)
}