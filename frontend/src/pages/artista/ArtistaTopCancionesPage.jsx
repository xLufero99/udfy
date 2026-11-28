import { useEffect, useState } from 'react'
import { AsyncContent, EmptyState, ErrorState, SkeletonList } from '../../components/ui'
import { misTopCanciones } from '../../services/artistas.js'
import { leerClaims } from '../../services/http.js'
import { formatearDuracion, formatearNumero, miniaturaYoutube } from '../../utils/format.js'
import '../admin/admin.css'
import './artista.css'

const LIMITES = [5, 10, 20, 50]

/**
 * A3 · Panel del artista: sus canciones más reproducidas.
 * Ruta sugerida (N3): /mis-top-canciones, solo rol ARTISTA.
 */
export default function ArtistaTopCancionesPage() {
  const esArtista = leerClaims()?.id_artista != null

  const [limite, setLimite] = useState(10)
  const [top, setTop] = useState([])
  const [loading, setLoading] = useState(esArtista)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)

  useEffect(() => {
    if (!esArtista) return undefined
    let activo = true
    misTopCanciones(limite)
      .then((data) => {
        if (!activo) return
        setTop(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (!activo) return
        setError(err)
        setLoading(false)
      })
    return () => {
      activo = false
    }
  }, [esArtista, limite, recargas])

  function recargar(nuevoLimite = limite) {
    setLoading(true)
    setError(null)
    if (nuevoLimite === limite) setRecargas((n) => n + 1)
    else setLimite(nuevoLimite)
  }

  if (!esArtista) {
    return (
      <main className="adm-page">
        <ErrorState title="Sin perfil de artista" error="Inicia sesión con una cuenta de artista para ver tus estadísticas." />
      </main>
    )
  }

  const maximo = Math.max(1, ...top.map((c) => c.totalReproducciones ?? 0))
  const totalReproducciones = top.reduce((suma, c) => suma + (c.totalReproducciones ?? 0), 0)

  return (
    <main className="adm-page">
      <header className="adm-header">
        <h1>Mis canciones más escuchadas</h1>
        <p>Ranking de tus canciones según el número de reproducciones.</p>
      </header>

      <section className="adm-panel" aria-labelledby="top-titulo">
        <div className="adm-toolbar">
          <h2 id="top-titulo">Top {limite}</h2>
          <div className="art-limit">
            <label className="adm-label" htmlFor="top-limite">
              Mostrar
            </label>
            <select
              id="top-limite"
              className="adm-input"
              value={limite}
              onChange={(e) => recargar(Number(e.target.value))}
              disabled={loading}
            >
              {LIMITES.map((n) => (
                <option key={n} value={n}>
                  {n} canciones
                </option>
              ))}
            </select>
          </div>
        </div>

        <AsyncContent
          loading={loading}
          error={error}
          isEmpty={top.length === 0}
          onRetry={() => recargar()}
          skeleton={<SkeletonList rows={5} label="Cargando tu top…" />}
          empty={
            <EmptyState
              icon="📈"
              title="Aún no hay reproducciones"
              message="Cuando los oyentes escuchen tus canciones, aquí verás cuáles son las favoritas."
            />
          }
        >
          {totalReproducciones > 0 && (
            <p className="adm-hint">{formatearNumero(totalReproducciones)} reproducciones en este top</p>
          )}
          <ol className="art-top">
            {top.map((cancion, i) => {
              const plays = cancion.totalReproducciones ?? 0
              return (
                <li key={cancion.idCancion} className="art-top__item">
                  <span className="art-top__pos" aria-label={`Puesto ${i + 1}`}>
                    {i + 1}
                  </span>
                  {cancion.youtubeId ? (
                    <img
                      className="art-thumb"
                      src={miniaturaYoutube(cancion.youtubeId)}
                      alt=""
                      loading="lazy"
                      width={96}
                      height={54}
                    />
                  ) : (
                    <span className="art-thumb art-thumb--vacia" aria-hidden="true">
                      🎵
                    </span>
                  )}
                  <div className="art-top__info">
                    <div className="art-top__titulo">{cancion.titulo}</div>
                    <div className="adm-row__meta">
                      {[cancion.nombreGenero, formatearDuracion(cancion.duracionSegundos)].filter(Boolean).join(' · ')}
                    </div>
                    <div className="art-bar" aria-hidden="true">
                      <div className="art-bar__fill" style={{ width: `${(plays / maximo) * 100}%` }} />
                    </div>
                  </div>
                  <span className="art-top__plays">
                    <strong>{formatearNumero(plays)}</strong>
                    <span> {plays === 1 ? 'reproducción' : 'reproducciones'}</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </AsyncContent>
      </section>
    </main>
  )
}
