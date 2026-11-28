/**
 * Convierte un error de la API en un mensaje para el usuario,
 * siguiendo la tabla "Comportamiento recomendado en la UI" de guia_para_frontend.md.
 *
 * Funciona con el Error simple que lanza hoy apiFetch (solo `message`)
 * y con un error enriquecido que tenga `status` (p. ej. ApiClientError de N1).
 */
export function getErrorMessage(error) {
  if (!error) return ''
  if (typeof error === 'string') return error

  const status = error.status ?? error.body?.status

  switch (status) {
    case 401:
      return 'Tu sesión expiró. Vuelve a iniciar sesión.'
    case 403:
      return 'No tienes permiso para esta acción.'
    case 404:
      return 'No encontrado.'
    case 500:
      return 'Ocurrió un error en el servidor. Inténtalo de nuevo más tarde.'
    default:
      break
  }

  // fetch lanza TypeError cuando no hay red o el servidor no responde
  if (error instanceof TypeError) {
    return 'No se pudo conectar con el servidor.'
  }

  return error.message || 'Ocurrió un error inesperado.'
}
