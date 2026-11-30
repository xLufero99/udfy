import { ROUTES } from '../../rutas.js'

// Secciones del menú lateral. Solo se listan rutas que ya existen en App.jsx.
export const ENLACES_PUBLICOS = [
  { to: ROUTES.home, etiqueta: 'Inicio', exacto: true },
  /*{ to: ROUTES.diagnostico, etiqueta: 'Cliente HTTP' },*/
]

export const ENLACES_COMUNES = [
  { to: ROUTES.reproductor, etiqueta: 'Reproductor' },
  { to: ROUTES.buscar, etiqueta: 'Buscar' },
  { to: ROUTES.generos, etiqueta: 'Explorar géneros', exacto: true },
  { to: ROUTES.artistas, etiqueta: 'Explorar artistas', exacto: true },
]

export const ENLACES_POR_ROL = {
    OYENTE: [
    { to: ROUTES.perfilOyente, etiqueta: 'Mi perfil' },
    { to: ROUTES.historial, etiqueta: 'Historial' },
  ],
  ARTISTA: [
    { to: ROUTES.perfilArtista, etiqueta: 'Mi perfil' },
    { to: ROUTES.misCanciones, etiqueta: 'Mis canciones' },
    { to: ROUTES.nuevaCancion, etiqueta: 'Nueva canción' },
    { to: ROUTES.topCanciones, etiqueta: 'Mi top' },
  ],
  ADMIN: [
    { to: ROUTES.reportes, etiqueta: 'Reportes' },
    { to: ROUTES.generosAdmin, etiqueta: 'Géneros' },
    { to: ROUTES.artistasAdmin, etiqueta: 'Artistas' },
    { to: ROUTES.cuentas, etiqueta: 'Cuentas' },
  ],
  ANALISTA: [{ to: ROUTES.reportes, etiqueta: 'Reportes' }],
}