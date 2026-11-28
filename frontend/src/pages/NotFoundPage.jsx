import { Link } from 'react-router-dom'
import './notFound.css'

export default function NotFoundPage() {
  return (
    <main className="pg-centro">
      <div className="ui-state" role="status">
        <p className="ui-state__title">404 · Página no encontrada</p>
        <p className="ui-state__message">
          La dirección que buscas no existe o cambió. Revisa el enlace o vuelve al inicio.
        </p>
        <div className="ui-state__actions">
          <Link className="ui-btn ui-btn--primary" to="/">
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  )
}
