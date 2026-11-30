// Canciones de muestra para la vista previa pública de la landing (D10).
// El backend no tiene endpoint público de canciones (todos exigen login),
// por eso se definen aquí. Pega links de YouTube que se puedan incrustar
// y de los que tengan permiso para usar. Si "titulo" o "link" quedan vacíos,
// esa canción no se muestra; si ninguna es válida, la sección no aparece.
export const CANCIONES_DEMO = [
  { id: '9', titulo: 'Labios Rotos', artista: 'Zoe', link: 'https://www.youtube.com/watch?v=7h2ryr_uUEs'},
  { id: '3', titulo: 'El Baile del Perrito', artista: 'Wilfrido Vargas', link: 'https://www.youtube.com/watch?v=fs1Fg07CsQs' },
  { id: '8', titulo: 'Día Tras Día', artista: 'Andrés Cepeda', link: 'https://www.youtube.com/watch?v=iOCmXggrcqM' },
]