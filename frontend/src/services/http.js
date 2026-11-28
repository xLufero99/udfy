import { apiFetch } from '../api.js'

// Misma clave que propone la guía (sección 2) para guardar el JWT.
// TODO(N1/N2): cuando exista authFetch en api.js, reemplazar este helper por ese.
const TOKEN_KEY = 'udfy_token'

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
