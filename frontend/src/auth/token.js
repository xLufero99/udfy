export const TOKEN_KEY = 'udfy_token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    return false
  }
  return true
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    return false
  }
  return true
}

export function decodeJwt(token) {
  if (!token) return null
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function getSession() {
  const token = getToken()
  if (!token) return null

  const claims = decodeJwt(token)
  if (!claims) return null

  if (claims.exp && claims.exp * 1000 <= Date.now()) {
    clearToken()
    return null
  }

  return {
    token,
    idCuenta: Number(claims.sub),
    rol: claims.rol ?? null,
    idUsuario: claims.id_usuario ?? null,
    idArtista: claims.id_artista ?? null,
    exp: claims.exp ?? null,
  }
}

export function minutosParaExpirar(exp) {
  if (!exp) return null
  return Math.max(0, Math.round((exp * 1000 - Date.now()) / 60000))
}
