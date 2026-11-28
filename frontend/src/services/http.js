import { authFetch } from '../api.js'
import { decodeJwt, getToken } from '../auth/token.js'

export { clearToken, decodeJwt, getSession, getToken, setToken } from '../auth/token.js'

export function authRequest(path, options = {}) {
  return authFetch(path, options)
}

export function leerClaims() {
  const token = getToken()
  if (!token) return null
  return decodeJwt(token)
}
