import { getErrorMessage } from './errorMessages.js'
import './ui.css'

/**
 * Estado vacío: "no hay canciones", "aún no tienes reproducciones", etc.
 *
 * <EmptyState title="Sin canciones" message="Sube tu primera canción." action={<button>...</button>} />
 */
export function EmptyState({ icon = '🎵', title = 'No hay nada por aquí', message, action }) {
  return (
    <div className="ui-state">
      <span className="ui-state__icon" aria-hidden="true">
        {icon}
      </span>
      <p className="ui-state__title">{title}</p>
      {message && <p className="ui-state__message">{message}</p>}
      {action && <div className="ui-state__actions">{action}</div>}
    </div>
  )
}

/**
 * Estado de error con botón "Reintentar" opcional.
 * `error` puede ser un Error, un error de la API con `status`, o un string.
 */
export function ErrorState({ error, title = 'Algo salió mal', onRetry }) {
  return (
    <div className="ui-state ui-state--error" role="alert">
      <span className="ui-state__icon" aria-hidden="true">
        ⚠️
      </span>
      <p className="ui-state__title">{title}</p>
      <p className="ui-state__message">{getErrorMessage(error)}</p>
      {onRetry && (
        <div className="ui-state__actions">
          <button type="button" className="ui-btn" onClick={onRetry}>
            Reintentar
          </button>
        </div>
      )}
    </div>
  )
}

/**
 * Decide qué mostrar según el estado de una petición:
 * carga → skeleton, error → ErrorState, vacío → EmptyState, si no → children.
 *
 * <AsyncContent
 *   loading={loading}
 *   error={error}
 *   isEmpty={canciones.length === 0}
 *   skeleton={<SkeletonCards />}
 *   empty={<EmptyState title="Sin canciones" />}
 *   onRetry={cargar}
 * >
 *   ...lista...
 * </AsyncContent>
 */
export function AsyncContent({ loading, error, isEmpty, skeleton, empty, onRetry, children }) {
  if (loading) return skeleton ?? null
  if (error) return <ErrorState error={error} onRetry={onRetry} />
  if (isEmpty) return empty ?? <EmptyState />
  return children
}
