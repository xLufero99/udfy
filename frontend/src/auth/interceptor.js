import { clearToken } from './token.js'

const apiErrorHandlers = new Set()
const sessionExpiredHandlers = new Set()

export function onApiError(handler) {
  apiErrorHandlers.add(handler)
  return () => apiErrorHandlers.delete(handler)
}

export function onSessionExpired(handler) {
  sessionExpiredHandlers.add(handler)
  return () => sessionExpiredHandlers.delete(handler)
}

export function backendMessage(error) {
  return error?.body?.message || error?.message || 'Ocurrió un error inesperado.'
}

export function reportApiError(error) {
  const status = error?.status ?? null

  if (status === 401) {
    clearToken()
    sessionExpiredHandlers.forEach((handler) => handler(error))
    return
  }

  const payload = {
    status,
    message: backendMessage(error),
    body: error?.body ?? null,
    error,
  }
  apiErrorHandlers.forEach((handler) => handler(payload))
}
