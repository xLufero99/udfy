import { authRequest } from './http.js'

/** GET /api/canciones/artista/{idArtista}?page=&size= → Page<CancionResponse>. Cualquier rol autenticado. */
export function cancionesPorArtista(idArtista, page = 0, size = 20) {
  return authRequest(`/canciones/artista/${idArtista}?page=${page}&size=${size}`)
}

/** GET /api/canciones/genero/{idGenero}?page=&size= → Page<CancionResponse>. Cualquier rol autenticado. */
export function cancionesPorGenero(idGenero, page = 0, size = 20) {
  return authRequest(`/canciones/genero/${idGenero}?page=${page}&size=${size}`)
}

/**
 * POST /api/canciones → 201 CancionResponse. Solo ARTISTA (el artista sale del JWT).
 * Body: { titulo, idGenero, duracionSegundos, youtubeLink, fechaLanzamiento: "yyyy-MM-dd" }
 */
export function crearCancion(datos) {
  return authRequest('/canciones', { method: 'POST', body: JSON.stringify(datos) })
}

/** PUT /api/canciones/{id} → CancionResponse. 404 si la canción no es del artista del JWT. */
export function actualizarCancion(idCancion, datos) {
  return authRequest(`/canciones/${idCancion}`, { method: 'PUT', body: JSON.stringify(datos) })
}

/** Traduce los errores de canciones a mensajes claros. */
export function mensajeErrorCancion(error) {
  switch (error?.message) {
    case 'Link de YouTube inválido':
      return 'El link de YouTube no es válido. Copia el enlace completo del video.'
    case 'Validation failed':
      return 'Revisa los datos: todos los campos son obligatorios.'
    case 'Check constraint violation':
      return 'La duración debe ser mayor que cero y la fecha posterior a 1900.'
    case 'Canción no encontrada':
      return 'La canción no existe o no es tuya.'
    case 'No se puede completar la operación porque hay registros relacionados':
      return 'El género elegido no existe.'
    default:
      return error
  }
}
