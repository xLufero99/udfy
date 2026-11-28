import './ui.css'

/**
 * Bloque gris animado que ocupa el lugar del contenido mientras carga.
 *
 * <Skeleton width="60%" height={16} />
 * <Skeleton circle width={48} height={48} />
 */
export function Skeleton({ width = '100%', height = 16, circle = false, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`ui-skeleton ${circle ? 'ui-skeleton--circle' : ''} ${className}`}
      style={{ width, height }}
    />
  )
}

/** Envoltorio accesible: anuncia "Cargando..." a lectores de pantalla. */
function SkeletonRoot({ label = 'Cargando...', className, children }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="ui-sr-only">{label}</span>
      {children}
    </div>
  )
}

/** Varias líneas de texto. La última más corta. */
export function SkeletonText({ lines = 3, label }) {
  return (
    <SkeletonRoot label={label} className="ui-skeleton-text">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 && lines > 1 ? '60%' : '100%'} height={14} />
      ))}
    </SkeletonRoot>
  )
}

/** Rejilla de tarjetas (canciones, artistas, géneros). Responsive por auto-fill. */
export function SkeletonCards({ count = 6, label }) {
  return (
    <SkeletonRoot label={label} className="ui-skeleton-grid">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="ui-skeleton-card">
          <Skeleton height={120} />
          <Skeleton width="80%" height={16} />
          <Skeleton width="50%" height={14} />
        </div>
      ))}
    </SkeletonRoot>
  )
}

/** Lista de filas con avatar opcional (historial, tablas de admin, top canciones). */
export function SkeletonList({ rows = 5, avatar = true, label }) {
  return (
    <SkeletonRoot label={label} className="ui-skeleton-list">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="ui-skeleton-row">
          {avatar && <Skeleton circle width={40} height={40} />}
          <div className="ui-skeleton-row__body">
            <Skeleton width="70%" height={14} />
            <Skeleton width="40%" height={12} />
          </div>
        </div>
      ))}
    </SkeletonRoot>
  )
}
