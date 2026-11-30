import { AsyncContent, EmptyState, SkeletonCards } from '../ui'
import './rejillaTarjetas.css'

/**
 * Base de ListaCanciones y ListaArtistas: rejilla responsive de tarjetas
 * con estados de carga, error (con reintento) y vacío.
 * `encabezado` va antes de la rejilla y `children` después (p. ej. la paginación).
 */
export function RejillaTarjetas({
  elementos,
  obtenerClave,
  renderTarjeta,
  cargando = false,
  error = null,
  onReintentar,
  textoCarga,
  esqueletos = 6,
  vacio,
  encabezado,
  children,
}) {
  const lista = Array.isArray(elementos) ? elementos : []

  return (
    <AsyncContent
      loading={cargando}
      error={error}
      isEmpty={lista.length === 0}
      onRetry={onReintentar}
      skeleton={<SkeletonCards count={esqueletos} label={textoCarga} />}
      empty={<EmptyState {...vacio} />}
    >
      {encabezado}
      <ul className="rt-rejilla">
        {lista.map((elemento) => (
          <li key={obtenerClave(elemento)}>{renderTarjeta(elemento)}</li>
        ))}
      </ul>
      {children}
    </AsyncContent>
  )
}