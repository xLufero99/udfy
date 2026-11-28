import { navigateTo, ROUTES } from '../auth/navigate.js'
import '../auth/auth.css'

export default function SinPermisoPage({ rol, roles }) {
  const requeridos = (roles ?? []).join(' o ')

  return (
    <main className="au-centro">
      <div className="ui-state ui-state--error" role="alert">
        <p className="ui-state__title">Sin permiso</p>
        <p className="ui-state__message">
          Esta sección requiere el rol {requeridos}. Tu sesión tiene el rol {rol ?? 'desconocido'}.
        </p>
        <div className="ui-state__actions">
          <button type="button" className="ui-btn" onClick={() => navigateTo(ROUTES.home)}>
            Ir al inicio
          </button>
        </div>
      </div>
    </main>
  )
}
