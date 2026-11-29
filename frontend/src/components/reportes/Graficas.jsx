/**
 * Gráficas en CSS puro (sin librerías), para el dashboard del analista (N9).
 * Reciben datos ya normalizados: [{ id?, etiqueta, valor }].
 */
import './graficas.css'

function maximoDe(datos) {
  return datos.reduce((max, d) => Math.max(max, Number(d.valor) || 0), 0)
}

/** Barras horizontales: etiqueta a la izquierda, proporción al centro, valor a la derecha. */
export function GraficaBarras({ datos, formatoValor, ariaLabel }) {
  const maximo = maximoDe(datos)

  return (
    <ul className="grf-barras" aria-label={ariaLabel}>
      {datos.map((d) => (
        <li key={d.id ?? d.etiqueta} className="grf-barra">
          <span className="grf-barra__etiqueta" title={d.etiqueta}>
            {d.etiqueta}
          </span>
          <span className="grf-barra__pista" aria-hidden="true">
            <span
              className="grf-barra__lleno"
              style={{ width: `${maximo > 0 ? ((Number(d.valor) || 0) / maximo) * 100 : 0}%` }}
            />
          </span>
          <span className="grf-barra__valor">{formatoValor(d.valor)}</span>
        </li>
      ))}
    </ul>
  )
}

/** Columnas verticales para series de tiempo (meses, años). */
export function GraficaColumnas({ datos, formatoValor, ariaLabel }) {
  const maximo = maximoDe(datos)

  return (
    <div className="grf-columnas" role="group" aria-label={ariaLabel}>
      {datos.map((d) => (
        <div
          key={d.etiqueta}
          className="grf-columna"
          title={`${d.etiqueta}: ${formatoValor(d.valor)}`}
        >
          <span className="grf-columna__valor">{formatoValor(d.valor)}</span>
          <span className="grf-columna__cuerpo" aria-hidden="true">
            <span
              className="grf-columna__lleno"
              style={{ height: `${maximo > 0 ? ((Number(d.valor) || 0) / maximo) * 100 : 0}%` }}
            />
          </span>
          <span className="grf-columna__etiqueta" title={d.etiqueta}>
            {d.etiqueta}
          </span>
        </div>
      ))}
    </div>
  )
}
