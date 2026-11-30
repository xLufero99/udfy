import { API_FALSA } from '../playwright.config.js'

/** Datos de ejemplo con la misma forma que devuelve el backend (ver guia_para_frontend.md). */
export const GENEROS = [
  { idGenero: 1, nombre: 'Rock' },
  { idGenero: 2, nombre: 'Salsa' },
  { idGenero: 3, nombre: 'Vallenato' },
]

export const ARTISTAS = [
  { idArtista: 7, nombre: 'Los Andes', pais: 'Colombia', edad: 30, idGenero: 1, nombreGenero: 'Rock' },
  { idArtista: 8, nombre: 'Grupo Caney', pais: 'Colombia', edad: 40, idGenero: 2, nombreGenero: 'Salsa' },
]

export const CANCIONES = [
  {
    idCancion: 11,
    titulo: 'Cumbre',
    duracionSegundos: 215,
    fechaLanzamiento: '2024-03-01',
    youtubeId: 'dQw4w9WgXcQ',
    idArtista: 7,
    nombreArtista: 'Los Andes',
    idGenero: 1,
    nombreGenero: 'Rock',
  },
  {
    idCancion: 12,
    titulo: 'Páramo',
    duracionSegundos: 184,
    fechaLanzamiento: '2023-08-15',
    youtubeId: 'oHg5SJYRHA0',
    idArtista: 7,
    nombreArtista: 'Los Andes',
    idGenero: 1,
    nombreGenero: 'Rock',
  },
]

export const CUENTAS = [
  { idCuenta: 1, email: 'admin@ud.edu.co', rol: 'ADMIN' },
  { idCuenta: 2, email: 'analista@ud.edu.co', rol: 'ANALISTA' },
]

/** Página de Spring Data (`number` empieza en 0). */
export function pagina(content, number = 0, size = 20) {
  const totalElements = content.length
  const totalPages = Math.max(1, Math.ceil(totalElements / size))
  return {
    content,
    number,
    size,
    totalElements,
    totalPages,
    first: number === 0,
    last: number >= totalPages - 1,
    numberOfElements: content.length,
    empty: content.length === 0,
  }
}

const CLAIMS_POR_ROL = {
  OYENTE: { sub: '20', rol: 'OYENTE', id_usuario: 5 },
  ARTISTA: { sub: '30', rol: 'ARTISTA', id_usuario: 6, id_artista: 7 },
  ADMIN: { sub: '1', rol: 'ADMIN' },
  ANALISTA: { sub: '2', rol: 'ANALISTA' },
}

function base64url(objeto) {
  return Buffer.from(JSON.stringify(objeto)).toString('base64url')
}

/** JWT falso (firma inventada): el frontend solo decodifica el payload. */
export function tokenFalso(rol) {
  const exp = Math.floor(Date.now() / 1000) + 2 * 60 * 60
  return `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url({ ...CLAIMS_POR_ROL[rol], exp })}.firma`
}

/** Deja la sesión iniciada con un rol antes de cargar la página. */
export async function iniciarSesionComo(page, rol) {
  await page.addInitScript((token) => {
    if (!sessionStorage.getItem('e2e-sesion')) {
      localStorage.setItem('udfy_token', token)
      sessionStorage.setItem('e2e-sesion', '1')
    }
  }, tokenFalso(rol))
}

export function errorApi(status, message, path = '/api') {
  return {
    status,
    json: { timestamp: new Date().toISOString(), status, error: 'Error', message, path },
  }
}

/**
 * Intercepta todas las peticiones a la API falsa.
 * `rutas` es un objeto { 'GET /generos': respuesta | (req) => respuesta }.
 * Una respuesta es { status?, json? }; si es un objeto sin `status` se manda como JSON con 200.
 * Devuelve la lista de peticiones recibidas para comprobar cuerpos y métodos.
 */
export async function simularApi(page, rutas = {}) {
  const peticiones = []
  const tabla = {
    'GET /health': { status: 'UP' },
    'GET /generos': GENEROS,
    'GET /artistas': ARTISTAS,
    ...rutas,
  }

  await page.route(/(ytimg\.com|youtube\.com|youtube-nocookie\.com)/, (route) =>
    route.fulfill({ status: 204, body: '' }),
  )

  await page.route(`${API_FALSA}/**`, async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const ruta = url.pathname.replace(/^\/api/, '')
    const clave = `${req.method()} ${ruta}`
    let cuerpo = null
    try {
      cuerpo = req.postDataJSON()
    } catch {
      cuerpo = req.postData()
    }
    peticiones.push({ metodo: req.method(), ruta, query: url.search, cuerpo })

    let respuesta = tabla[clave]
    if (respuesta === undefined) {
      const patron = Object.keys(tabla).find((k) => {
        const [metodo, plantilla] = k.split(' ')
        if (metodo !== req.method()) return false
        const re = new RegExp(`^${plantilla.replace(/:[^/]+/g, '[^/]+')}$`)
        return re.test(ruta)
      })
      respuesta = patron ? tabla[patron] : errorApi(404, `Sin simulación para ${clave}`, url.pathname)
    }
    if (typeof respuesta === 'function') respuesta = await respuesta({ cuerpo, ruta, query: url.searchParams })

    const tieneStatus = respuesta && typeof respuesta === 'object' && 'status' in respuesta && 'json' in respuesta
    const status = tieneStatus ? respuesta.status : 200
    const json = tieneStatus ? respuesta.json : respuesta
    if (status === 204) return route.fulfill({ status })
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(json) })
  })

  return peticiones
}
