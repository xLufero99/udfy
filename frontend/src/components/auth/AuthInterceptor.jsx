import { useEffect } from 'react'
import { onApiError } from '../../auth/interceptor.js'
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
    return offApiError
  }, [toast])

  return children
}
