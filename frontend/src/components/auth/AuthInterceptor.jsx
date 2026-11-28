import { useEffect } from 'react'
import { onApiError, onSessionExpired } from '../../auth/interceptor.js'
import { navigateTo, ROUTES } from '../../auth/navigate.js'
import { useToast } from '../ui'

export function AuthInterceptor({ children }) {
  const toast = useToast()

  useEffect(() => {
    const offApiError = onApiError(({ status, message, error }) => {
      if (status === 400 || status === 403 || status === 409) {
        toast.error(message)
        return
      }
      toast.error(error)
    })

    const offSessionExpired = onSessionExpired(() => {
      toast.error('Tu sesión expiró. Vuelve a iniciar sesión.')
      navigateTo(ROUTES.login)
    })

    return () => {
      offApiError()
      offSessionExpired()
    }
  }, [toast])

  return children
}
