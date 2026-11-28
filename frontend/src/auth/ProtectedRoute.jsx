import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './authContext.js'
import { ROUTES } from '../rutas.js'

export function ProtectedRoute({ roles }) {
  const { autenticado, sesion } = useAuth()
  const location = useLocation()

  if (!autenticado) {
    return <Navigate to={ROUTES.login} replace state={{ desde: location.pathname }} />
  }

  if (roles && !roles.includes(sesion.rol)) {
    return (
      <Navigate
        to={ROUTES.sinPermiso}
        replace
        state={{ rol: sesion.rol, rolesRequeridos: roles, desde: location.pathname }}
      />
    )
  }

  return <Outlet />
}
