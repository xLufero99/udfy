import { authRequest } from './http.js'

/** GET /api/artistas → ArtistaResponse[] ({ idArtista, nombre, pais, edad, idGenero }). Cualquier rol autenticado. */
export function listarArtistas() {
  return authRequest('/artistas')
}

/** GET /api/artistas/{id} → ArtistaResponse. No existe /api/artistas/me: usar el id_artista del JWT. */
export function obtenerArtista(idArtista) {
  return authRequest(`/artistas/${idArtista}`)
}

/** PUT /api/artistas/me → ArtistaResponse. Solo ARTISTA; el id sale del JWT. */
export function actualizarMiPerfil({ nombre, pais, edad, idGenero }) {
  return authRequest('/artistas/me', {
    method: 'PUT',
    body: JSON.stringify({ nombre, pais, edad, idGenero }),
  })
}

/** GET /api/artistas/me/top-canciones?limit= → TopCancionResponse[]. Solo ARTISTA. limit 1..50. */
export function misTopCanciones(limit = 10) {
  return authRequest(`/artistas/me/top-canciones?limit=${limit}`)
}

/**
 * DELETE /api/artistas/{id} → 204 sin body. Solo ADMIN.
 * 409 si el artista tiene canciones; 400 "Artista no encontrado" si ya no existe.
 */
export function eliminarArtista(idArtista) {
  return authRequest(`/artistas/${idArtista}`, { method: 'DELETE' })
}

const MENSAJE_RELACIONADOS = 'No se puede completar la operación porque hay registros relacionados'

/** Traduce los errores de eliminar artista a mensajes claros para el admin. */
export function mensajeErrorEliminarArtista(error, nombre = 'este artista') {
  switch (error?.message) {
    case MENSAJE_RELACIONADOS:
      return `No se puede eliminar a ${nombre} porque tiene canciones asociadas. Primero hay que quitar sus canciones.`
    case 'Artista no encontrado':
      return `${nombre} ya no existe; puede que otro administrador lo haya eliminado.`
    default:
      return error
  }
}
