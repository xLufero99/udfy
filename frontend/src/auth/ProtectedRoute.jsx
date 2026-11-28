import { useEffect } from 'react'
import SinPermisoPage from '../pages/SinPermisoPage.jsx'
import { useAuth } from './authContext.js'
import { ROUTES, navigateTo } from './navigate.js'
import './auth.css'

export function ProtectedRoute({ roles, children }) {
  const { autenticado, sesion } = useAuth()

  useEffect(() => {
    if (!autenticado) navigateTo(ROUTES.login)
  }, [autenticado])

  if (!autenticado) {
    return (
      <p className="au-aviso" role="status">
        Redirigiendo al inicio de sesión…
      </p>
    )
  }

  if (roles && !roles.includes(sesion.rol)) {
    return <SinPermisoPage rol={sesion.rol} roles={roles} />
  }

  return children
}
