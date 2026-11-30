export const ROUTES = {
  home: '/',
  login: '/login',
  diagnostico: '/diagnostico',
  reproductor: '/reproductor',
  historial: '/historial',
  reportes: '/reportes',
  sinPermiso: '/403',
  perfilArtista: '/mi-perfil-artista',
  topCanciones: '/mis-top-canciones',
  nuevaCancion: '/cancion/nueva',
  misCanciones: '/mis-canciones',
  generosAdmin: '/generos/admin',
  artistasAdmin: '/artistas/admin',
  cuentas: '/cuentas',
  diseno: '/diseno',
  registroOyente: '/registro/oyente',
  registroArtista: '/registro/artista',
  perfilOyente: '/mi-perfil',
  generos: '/generos',
  generoCanciones: '/genero/:idGenero/canciones',
  artistas: '/artistas',
  artistaDetalle: '/artistas/:idArtista',
}

/** Ruta concreta de las canciones de un género: /genero/3/canciones */
export function rutaCancionesGenero(idGenero) {
  return `/genero/${idGenero}/canciones`
}

/** Ruta concreta del detalle de un artista: /artistas/3 */
export function rutaArtista(idArtista) {
  return `/artistas/${idArtista}`
}
