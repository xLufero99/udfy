import './ui.css'

/**
 * Calcula qué números de página mostrar (base 0), con '…' para huecos.
 * Ej. página 5 de 20 → [0, '…', 4, 5, 6, '…', 19]
 */
function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i)

  const items = [0]
  const start = Math.max(1, current - 1)
  const end = Math.min(total - 2, current + 1)

  if (start > 1) items.push('start-ellipsis')
  for (let i = start; i <= end; i++) items.push(i)
  if (end < total - 2) items.push('end-ellipsis')
  items.push(total - 1)

  return items
}

/**
 * Paginación para respuestas Page<...> de Spring.
 * Recibe el objeto de página tal cual lo devuelve el backend
 * ({ number, totalPages, totalElements, size, numberOfElements, first, last }).
 * `number` empieza en 0 igual que el parámetro `page` del backend.
 *
 * <Pagination page={data} onPageChange={(p) => setPage(p)} disabled={loading} />
 */
export function Pagination({ page, onPageChange, disabled = false }) {
  if (!page || page.totalPages <= 1) return null

  const { number, totalPages, totalElements, size, numberOfElements } = page
  const isFirst = page.first ?? number === 0
  const isLast = page.last ?? number >= totalPages - 1

  const from = number * size + 1
  const to = number * size + (numberOfElements ?? size)

  function go(target) {
    if (disabled || target === number || target < 0 || target >= totalPages) return
    onPageChange(target)
  }

  return (
    <nav className="ui-pagination" aria-label="Paginación">
      <ul className="ui-pagination__list">
        <li>
          <button
            type="button"
            className="ui-btn"
            onClick={() => go(number - 1)}
            disabled={disabled || isFirst}
          >
            <span aria-hidden="true">‹</span> Anterior
          </button>
        </li>

        {getPageItems(number, totalPages).map((item) =>
          typeof item === 'number' ? (
            <li key={item} className="ui-pagination__number">
              <button
                type="button"
                className="ui-btn ui-pagination__page"
                aria-current={item === number ? 'page' : undefined}
                aria-label={`Página ${item + 1}`}
                onClick={() => go(item)}
                disabled={disabled}
              >
                {item + 1}
              </button>
            </li>
          ) : (
            <li key={item} className="ui-pagination__ellipsis" aria-hidden="true">
              …
            </li>
          ),
        )}

        <li className="ui-pagination__compact" aria-hidden="true">
          {number + 1} / {totalPages}
        </li>

        <li>
          <button
            type="button"
            className="ui-btn"
            onClick={() => go(number + 1)}
            disabled={disabled || isLast}
          >
            Siguiente <span aria-hidden="true">›</span>
          </button>
        </li>
      </ul>

      {totalElements != null && (
        <p className="ui-pagination__summary">
          Mostrando {from}–{to} de {totalElements}
        </p>
      )}
    </nav>
  )
}
