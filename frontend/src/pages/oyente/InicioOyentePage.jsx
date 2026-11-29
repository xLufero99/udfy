import { useEffect, useState } from 'react'
import { useCola } from '../../components/cola/colaContext.js'
import { AsyncContent, EmptyState, SkeletonCards } from '../../components/ui'
import { misRecomendaciones } from '../../services/recomendaciones.js'
import { formatearDuracion, miniaturaYoutube } from '../../utils/format.js'
import './inicioOyente.css'

const LIMITE = 10

/**
 * N7 · Inicio del oyente: recomendaciones del backend.
 * Es la portada cuando la sesión es OYENTE. Las tarjetas alimentan la
 * cola (N6): "Reproducir" salta a la pista ahora y "Encolar" la añade
 * al final; la reproducción y su registro pasan por el mini-player.
 */
export default function InicioOyentePage() {
  const { actual, encolar, reproducirAhora, estaEnCola } = useCola()

  const [recomendaciones, setRecomendaciones] = useState(null)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)

  useEffect(() => {
    let activo = true
    misRecomendaciones(LIMITE)
      .then((datos) => {
        if (!activo) return
        setRecomendaciones(Array.isArray(datos) ? datos : [])
        setError(null)
      })
      .catch((err) => {
        if (!activo) return
        setError(err)
        setRecomendaciones(null)
      })
    return () => {
      activo = false
    }
  }, [recargas])

  const lista = recomendaciones ?? []
  const primeraConVideo = lista.find((c) => c.youtubeId)

  function reproducirTodo() {
    if (!primeraConVideo) return
    reproducirAhora(primeraConVideo)
    lista.filter((c) => c.idCancion !== primeraConVideo.idCancion).forEach(encolar)
  }

  return (
    <main className="oyi-page">
      <header className="oyi-cabecera">
        <div>
          <h1>Para ti</h1>
          <p>Recomendaciones según lo que has estado escuchando.</p>
        </div>
        <div className="oyi-cabecera__acciones">
          <button
            type="button"
            className="ui-btn ui-btn--primary"
            onClick={reproducirTodo}
            disabled={!primeraConVideo}
          >
            Reproducir todo
          </button>
          <button
            type="button"
            className="ui-btn"
            onClick={() => lista.forEach(encolar)}
            disabled={lista.length === 0}
          >
            Encolar todas
          </button>
        </div>
      </header>

      <AsyncContent
        loading={recomendaciones === null && !error}
        error={error}
        isEmpty={lista.length === 0}
        onRetry={() => setRecargas((n) => n + 1)}
        skeleton={<SkeletonCards count={8} label="Cargando recomendaciones…" />}
        empty={
          <EmptyState
            title="Sin recomendaciones todavía"
            message="Escucha algunas canciones desde el reproductor y te traemos sugerencias aquí."
          />
        }
      >
        <ul className="oyi-rejilla">
          {lista.map((cancion) => {
            const sonando = actual?.idCancion === cancion.idCancion
            return (
              <li key={cancion.idCancion} className="oyi-tarjeta">
                {cancion.youtubeId ? (
                  <img
                    className="oyi-miniatura"
                    src={miniaturaYoutube(cancion.youtubeId)}
                    alt=""
                    loading="lazy"
                    width="320"
                    height="180"
                  />
                ) : (
                  <div className="oyi-miniatura oyi-miniatura--vacia" aria-hidden="true">
                    Sin video disponible
                  </div>
                )}
                <div className="oyi-cuerpo">
                  <span className="oyi-titulo">{cancion.titulo}</span>
                  <span className="oyi-meta">{cancion.nombreArtista}</span>
                  <div className="oyi-chips">
                    <span className="oyi-chip oyi-chip--genero">{cancion.nombreGenero}</span>
                    <span className="oyi-chip">{formatearDuracion(cancion.duracionSegundos)}</span>
                  </div>
                </div>
                <div className="oyi-acciones">
                  <button
                    type="button"
                    className="ui-btn ui-btn--primary"
                    aria-pressed={sonando}
                    aria-label={`Reproducir ${cancion.titulo}`}
                    disabled={!cancion.youtubeId}
                    onClick={() => reproducirAhora(cancion)}
                  >
                    {sonando ? 'Sonando' : 'Reproducir'}
                  </button>
                  <button
                    type="button"
                    className="ui-btn"
                    disabled={estaEnCola(cancion.idCancion)}
                    aria-label={`Encolar ${cancion.titulo}`}
                    onClick={() => encolar(cancion)}
                  >
                    {estaEnCola(cancion.idCancion) ? 'En cola' : 'Encolar'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </AsyncContent>
    </main>
  )
}
