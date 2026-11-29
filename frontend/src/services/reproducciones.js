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

/**
 * GET /api/reproducciones/me?page=&size= → Page<HistorialReproduccionResponse>.
 * Solo OYENTE. Orden descendente por fecha. Sin youtubeId: el historial
 * no permite reproducir de nuevo (no existe GET /api/canciones/{id}).
 */
export function miHistorial(page = 0, size = 20) {
  return authRequest(`/reproducciones/me?page=${page}&size=${size}`)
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
