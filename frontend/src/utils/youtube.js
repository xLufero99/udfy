// Misma regla que el backend (YoutubeIdExtractor): hosts permitidos y ID de 11 caracteres.
const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'])
const ID_RE = /^[A-Za-z0-9_-]{11}$/

/**
 * Extrae el ID de un link de YouTube o devuelve null si no es válido.
 * Acepta watch?v=, youtu.be/, /shorts/ y /embed/.
 */
export function extraerYoutubeId(link) {
  if (!link) return null
  let url
  try {
    url = new URL(link.trim())
  } catch {
    return null
  }
  if (!['http:', 'https:'].includes(url.protocol) || !HOSTS.has(url.hostname.toLowerCase())) return null

  let id = null
  if (url.hostname.toLowerCase() === 'youtu.be') {
    id = url.pathname.split('/')[1]
  } else if (url.pathname.startsWith('/watch')) {
    id = url.searchParams.get('v')
  } else {
    const [, tipo, valor] = url.pathname.split('/')
    if (tipo === 'shorts' || tipo === 'embed') id = valor
  }
  return id && ID_RE.test(id) ? id : null
}

/** Link canónico a partir del youtubeId que devuelve el backend (para precargar el formulario de edición). */
export function linkDesdeId(youtubeId) {
  return youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : ''
}
