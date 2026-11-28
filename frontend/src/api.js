import { reportApiError } from './auth/interceptor.js'
import { getToken } from './auth/token.js'

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://udfy-production.up.railway.app/api'

export class ApiClientError extends Error {
  constructor(status, body) {
    super(body?.message || `Error ${status}`)
    this.name = 'ApiClientError'
    this.status = status
    this.body = body ?? null
  }
}

async function parseBody(response) {
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json().catch(() => null)
  }

  const text = await response.text().catch(() => '')
  return text || null
}

export async function apiFetch(path, options = {}) {
  const { skipInterceptor, headers, body, onResponse, ...rest } = options
  const nextHeaders = { Accept: 'application/json', ...(headers || {}) }

  if (body && !('Content-Type' in nextHeaders)) {
    nextHeaders['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      body,
      headers: nextHeaders,
    })
  } catch (error) {
    if (!skipInterceptor) reportApiError(error)
    throw error
  }

  onResponse?.(response)

  const data = await parseBody(response)

  if (!response.ok) {
    const error = new ApiClientError(response.status, data)
    if (!skipInterceptor) reportApiError(error)
    throw error
  }

  return data
}

export async function authFetch(path, options = {}) {
  const { headers, ...rest } = options
  const nextHeaders = { ...(headers || {}) }

  if (!('Authorization' in nextHeaders)) {
    const token = getToken()
    if (token) nextHeaders.Authorization = `Bearer ${token}`
  }

  return apiFetch(path, { ...rest, headers: nextHeaders })
}
