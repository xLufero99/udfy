import { authRequest } from './http.js'

/**
 * GET /api/recomendaciones/me?limit= → RecomendacionResponse[].
 * Solo OYENTE (el id_usuario sale del JWT). limit efectivo 1..50, por defecto 10.
 * El campo youtubeId puede venir null: la canción no tiene video asociado.
 */
export function misRecomendaciones(limit = 10) {
  return authRequest(`/recomendaciones/me?limit=${limit}`)
}
