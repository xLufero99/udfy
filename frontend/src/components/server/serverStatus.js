import { createContext, useContext } from 'react'
import { API_BASE_URL } from '../../api.js'

/**
 * Llama a GET /api/health con tiempo límite.
 * Devuelve true solo si el backend responde { status: "UP" }.
 * Nunca lanza: cualquier fallo (sin red, timeout, 5xx) devuelve false.
 */
export async function checkHealth({ timeoutMs = 15000, signal } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort)

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      signal: controller.signal,
      cache: 'no-store',
    })
    if (!response.ok) return false
    const data = await response.json().catch(() => null)
    return data?.status === 'UP'
  } catch {
    return false
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

export const ServerStatusContext = createContext(null)

/**
 * Estado del servidor dentro de <ServerGate>.
 *
 * const { recheck } = useServerStatus()
 * // p. ej. el cliente HTTP (N1) puede llamar recheck() si fetch falla por red,
 * // y se vuelve a mostrar la pantalla de "despertando el servidor".
 */
export function useServerStatus() {
  const ctx = useContext(ServerStatusContext)
  if (!ctx) {
    throw new Error('useServerStatus debe usarse dentro de <ServerGate>')
  }
  return ctx
}
