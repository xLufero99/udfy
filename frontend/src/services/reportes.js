import { authRequest } from './http.js'

/**
 * Reportes para ANALISTA o ADMIN (sección 6 de la guía).
 * Los que devuelven Page se leen desde `content`; los de series por
 * mes/año devuelven arrays con `limit` (rango efectivo 1..120, por
 * defecto 24). Las fechas agrupan en zona America/Bogota.
 */

/** GET /api/reportes/reproducciones-por-cancion?page=&size= → Page<{ idCancion, titulo, nombreArtista, nombreGenero, totalReproducciones }> */
export function reporteReproduccionesPorCancion(page = 0, size = 10) {
  return authRequest(`/reportes/reproducciones-por-cancion?page=${page}&size=${size}`)
}

/** GET /api/reportes/minutos-por-oyente?page=&size= → Page<{ idUsuario, nombre, totalMinutos }> */
export function reporteMinutosPorOyente(page = 0, size = 10) {
  return authRequest(`/reportes/minutos-por-oyente?page=${page}&size=${size}`)
}

/** GET /api/reportes/minutos-por-genero?page=&size= → Page<{ idGenero, nombre, totalMinutos }> */
export function reporteMinutosPorGenero(page = 0, size = 10) {
  return authRequest(`/reportes/minutos-por-genero?page=${page}&size=${size}`)
}

/** GET /api/reportes/reproducciones-por-mes?limit= → [{ mes: "2026-11", totalReproducciones }] */
export function reporteReproduccionesPorMes(limit = 24) {
  return authRequest(`/reportes/reproducciones-por-mes?limit=${limit}`)
}

/** GET /api/reportes/usuarios-por-anio?limit= → [{ anio, totalUsuarios }] */
export function reporteUsuariosPorAnio(limit = 24) {
  return authRequest(`/reportes/usuarios-por-anio?limit=${limit}`)
}
