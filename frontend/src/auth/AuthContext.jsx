import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../components/ui'
import { iniciarSesion } from '../services/auth.js'
import { AuthContext } from './authContext.js'
import { onSessionExpired } from './interceptor.js'
import { ROUTES } from '../rutas.js'
import { clearToken, getSession, setToken } from './token.js'

const INTERVALO_SESION_MS = 30000
const MENSAJE_EXPIRACION = 'Tu sesión expiró. Vuelve a iniciar sesión.'

export function AuthProvider({ children }) {
  const toast = useToast()
  const navigate = useNavigate()
  const [sesion, setSesion] = useState(() => getSession())
  const sesionRef = useRef(sesion)

  useEffect(() => {
    sesionRef.current = sesion
  }, [sesion])

  const expirar = useCallback(() => {
    setSesion(null)
    toast.error(MENSAJE_EXPIRACION)
    navigate(ROUTES.login, { replace: true })
  }, [toast, navigate])

  useEffect(() => onSessionExpired(expirar), [expirar])

  useEffect(() => {
    const id = setInterval(() => {
      const nueva = getSession()
      if (sesionRef.current && !nueva) {
        expirar()
        return
      }
      if (nueva) setSesion(nueva)
    }, INTERVALO_SESION_MS)
    return () => clearInterval(id)
  }, [expirar])

  const iniciaSesion = useCallback(
    async (credenciales) => {
      const { token } = await iniciarSesion(credenciales)
      setToken(token)
      const nueva = getSession()
      setSesion(nueva)
      toast.success('Sesión iniciada')
      return nueva
    },
    [toast],
  )

  const cierraSesion = useCallback(() => {
    clearToken()
    setSesion(null)
  }, [])

  const actualizaSesion = useCallback(() => setSesion(getSession()), [])

  const value = useMemo(
    () => ({
      sesion,
      autenticado: sesion !== null,
      rol: sesion?.rol ?? null,
      iniciaSesion,
      cierraSesion,
      actualizaSesion,
    }),
    [sesion, iniciaSesion, cierraSesion, actualizaSesion],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
