import { apiFetch } from '../api.js'

// Misma clave que propone la guía (sección 2) para guardar el JWT.
// TODO(N1/N2): cuando exista authFetch en api.js, reemplazar este helper por ese.
const TOKEN_KEY = 'udfy_token'

/**
 * Lee los claims del JWT guardado (solo para la UI; el backend decide los permisos).
 * Devuelve null si no hay token o no se puede leer.
 * TODO(N2): reemplazar por getSession() cuando exista el manejo de sesión.
 */
export function leerClaims() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

/**
 * Petición autenticada: añade `Authorization: Bearer <token>` y `Content-Type: application/json`.
 * Lanza el mismo Error que apiFetch (con `message` del backend).
 */
export function authRequest(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  return apiFetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
}
