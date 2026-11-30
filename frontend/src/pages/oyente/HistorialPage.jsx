import { useEffect, useState } from 'react'
import { AsyncContent, EmptyState, Pagination, SkeletonList } from '../../components/ui'
import { miHistorial } from '../../services/reproducciones.js'
import { formatearFechaHora, formatearMinutos } from '../../utils/format.js'
import './historial.css'

const PAGE_SIZE = 10

/**
 * N8 · Historial de reproducciones del oyente.
 * Ruta: /historial, solo OYENTE. Lee Page<HistorialReproduccionResponse>
 * de GET /api/reproducciones/me (orden descendente por fecha). Las filas
 * no son reproducibles: el historial no trae youtubeId y el backend no
 * expone GET /api/canciones/{id}.
 */
export default function HistorialPage() {
  const [pageData, setPageData] = useState(null)
  const [pagina, setPagina] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)

  useEffect(() => {
    let activo = true
    miHistorial(pagina, PAGE_SIZE)
      .then((datos) => {
        if (!activo) return
        setPageData(datos)
        setCargando(false)
      })
      .catch((err) => {
        if (!activo) return
        setError(err)
        setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [pagina, recargas])

  function recargar(nuevaPagina = pagina) {
    setCargando(true)
    setError(null)
    if (nuevaPagina === pagina) setRecargas((n) => n + 1)
    else setPagina(nuevaPagina)
  }

  const filas = pageData?.content ?? []
  const totalMinutos = filas.reduce((suma, f) => suma + (Number(f.minutosReproducidos) || 0), 0)

  return (
    <main className="his-page">
      <header className="his-cabecera">
        <div>
          <h1>Mi historial</h1>
          <p>Las reproducciones que has registrado, de la más reciente a la más antigua.</p>
        </div>
        {!cargando && !error && pageData && (
          <span className="his-total">
            {pageData.totalElements} reproducciones · {pageData.content.length} en esta página
          </span>
        )}
      </header>

      <section className="his-panel">
        <AsyncContent
          loading={cargando}
          error={error}
          isEmpty={filas.length === 0}
          onRetry={() => recargar()}
          skeleton={<SkeletonList rows={6} avatar={false} label="Cargando tu historial…" />}
          empty={
            <EmptyState
              title="Aún no has escuchado nada"
              message="Cuando reproduzcas canciones, aparecerán aquí con sus minutos y si las completaste."
            />
          }
        >
          <ul className="his-lista">
            {filas.map((fila) => (
              <li key={fila.idReproduccion} className="his-fila">
                <div className="his-cuando">
                  <time dateTime={fila.fechaReproduccion}>{formatearFechaHora(fila.fechaReproduccion)}</time>
                </div>
                <div className="his-pista">
                  <span className="his-titulo">{fila.titulo}</span>
                  <span className="his-meta">
                    {fila.nombreArtista} · {fila.nombreGenero}
                  </span>
                </div>
                <div className="his-datos">
                  <span className="his-minutos">{formatearMinutos(fila.minutosReproducidos)}</span>
                  <span className={`his-badge ${fila.completada ? 'his-badge--ok' : 'his-badge--parcial'}`}>
                    {fila.completada ? 'Completada' : 'Incompleta'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <p className="his-resumen">
            {formatearMinutos(totalMinutos)} reproducidos en esta página
          </p>
          <Pagination page={pageData} onPageChange={(p) => recargar(p)} disabled={cargando} />
        </AsyncContent>
      </section>
    </main>
  )
}
