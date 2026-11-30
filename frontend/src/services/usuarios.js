import { reportApiError } from '../auth/interceptor.js'
import { getErrorMessage } from '../components/ui/errorMessages.js'
import { authRequest } from './http.js'

/**
 * Pide /api/usuarios/me sin el aviso global de errores
 * Si el token venció (401) sí se avisa al interceptor para cerrar la sesión.
 */
async function pedirMiUsuario(options) {
  try {
    return await authRequest('/usuarios/me', { ...options, skipInterceptor: true })
  } catch (error) {
    if (error?.status === 401) reportApiError(error)
    throw error
  }
}

/** GET /api/usuarios/me → { idUsuario, nombre, pais, edad, fechaRegistro }. El id sale del JWT. */
export function obtenerMiUsuario() {
  return pedirMiUsuario()
}

/** PUT /api/usuarios/me → UsuarioResponse actualizado. Solo cambian nombre, país y edad. */
export function actualizarMiUsuario({ nombre, pais, edad }) {
  return pedirMiUsuario({
    method: 'PUT',
    body: JSON.stringify({ nombre: nombre.trim(), pais: pais.trim(), edad: Number(edad) }),
  })
}

/** Convierte un error al guardar el perfil en un texto para el usuario. */
export function mensajeErrorPerfil(error) {
  switch (error?.message) {
    case 'Validation failed':
      return 'El servidor rechazó los datos. Revisa nombre, país y edad.'
    case 'Check constraint violation':
      return 'La edad debe estar entre 1 y 119.'
    default:
      return getErrorMessage(error)
  }
}