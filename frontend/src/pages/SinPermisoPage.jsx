import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/authContext.js'
import './notFound.css'

export default function SinPermisoPage() {
  const { rol } = useAuth()
  const estado = useLocation()?.state

  const rolActual = estado?.rol ?? rol
  const requeridos = estado?.rolesRequeridos?.join(' o ')

  return (
    <main className="pg-centro">
      <div className="ui-state ui-state--error" role="alert">
        <p className="ui-state__title">403 · Sin permiso</p>
        <p className="ui-state__message">
          {requeridos
            ? `Esta sección requiere el rol ${requeridos}. Tu sesión tiene el rol ${rolActual ?? 'desconocido'}.`
            : 'No tienes permiso para acceder a esta sección.'}
        </p>
        <div className="ui-state__actions">
          <Link className="ui-btn" to="/">
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  )
}
