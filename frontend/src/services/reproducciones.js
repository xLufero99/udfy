import { authRequest } from './http.js'

/**
 * POST /api/reproducciones → 201 { message, idReproduccion }. Solo OYENTE.
 * El id_usuario sale del JWT; nunca se envía en el body.
 */
export function registrarReproduccion({ idCancion, minutosReproducidos, completada }) {
  return authRequest('/reproducciones', {
    method: 'POST',
    body: JSON.stringify({ idCancion, minutosReproducidos, completada }),
  })
}

/** Segundos → minutos con 2 decimales (NUMERIC(6,2) del backend). */
export function aMinutos(segundos) {
  return Math.round(((Number(segundos) || 0) / 60) * 100) / 100
}

export function mensajeErrorReproduccion(error) {
  switch (error?.message) {
    case 'Trigger violation':
      return 'La reproducción no puede ser anterior a tu registro en UDfy.'
    case 'Check constraint violation':
      return 'Los minutos reproducidos no son válidos.'
    case 'Validation failed':
      return 'Revisa los datos de la reproducción.'
    default:
      return error
  }
}
