import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

/**
 * Muestra notificaciones flotantes. Requiere <ToastProvider> arriba en el árbol (ya está en main.jsx).
 *
 * const toast = useToast()
 * toast.success('Canción creada')
 * toast.error(error)            // acepta Error de la API o string
 * toast.info('Guardando...', { duration: 2000 })
 */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast debe usarse dentro de <ToastProvider>')
  }
  return ctx
}
