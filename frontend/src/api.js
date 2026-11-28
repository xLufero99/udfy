export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://udfy-production.up.railway.app/api'

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null

  if (!response.ok) {
    throw new Error(data?.message || `Error ${response.status}`)
  }

  return data
}
