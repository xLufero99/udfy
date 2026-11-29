import { useEffect, useState } from 'react'
import { useCola } from './colaContext.js'
import ReproductorYouTube from '../reproductor/ReproductorYouTube.jsx'
import { EmptyState } from '../ui'
import { useRegistroReproducciones } from '../../hooks/useRegistroReproducciones.js'
import { formatearDuracion } from '../../utils/format.js'
import './miniPlayer.css'

/**
 * N6 · Mini-player fijo con la cola de reproducción.
 * Se monta en el Layout (fuera de <Outlet/>): la navegación no lo
 * desmonta y el iframe de YouTube sigue sonando entre pantallas.
 * El registro (N5) ocurre al terminar la pista o al saltar a otra.
 */
export function MiniPlayer() {
  const { cola, actual, indice, siguiente, anterior, quitar, limpiar, reproducirAhora } = useCola()
  const registrar = useRegistroReproducciones()
  const [colaAbierta, setColaAbierta] = useState(false)

  useEffect(() => {
    document.body.classList.add('mp-activo')
    return () => document.body.classList.remove('mp-activo')
  }, [])

  if (!actual) return null

  function alFin(idCancion, segundos) {
    registrar(idCancion, segundos, true)
    siguiente()
  }

  function alInterrumpida(idCancion, segundos) {
    registrar(idCancion, segundos, false)
  }

  return (
    <>
      <div className="mp-respaldo" aria-hidden="true" />

      <aside className="mp-fijo" aria-label="Reproductor fijo">
        {colaAbierta && (
          <section className="mp-cola" aria-label="Cola de reproducción">
            <div className="mp-cola__cabecera">
              <h2>Cola · {cola.length}</h2>
              <button type="button" className="ui-btn" onClick={limpiar} disabled={!cola.length}>
                Limpiar
              </button>
            </div>
            {cola.length === 0 ? (
              <EmptyState
                title="Cola vacía"
                message="Agrega canciones desde la página del reproductor."
              />
            ) : (
              <ul className="mp-cola__lista">
                {cola.map((cancion, posicion) => (
                  <li
                    key={cancion.idCancion}
                    className={`mp-fila${posicion === indice ? ' mp-fila--actual' : ''}`}
                    aria-current={posicion === indice ? 'true' : undefined}
                  >
                    <button
                      type="button"
                      className="mp-fila__boton"
                      onClick={() => reproducirAhora(cancion)}
                      aria-label={`Reproducir ${cancion.titulo}`}
                    >
                      <span className="mp-fila__posicion">{posicion + 1}</span>
                      <span className="mp-fila__info">
                        <span className="mp-fila__titulo">{cancion.titulo}</span>
                        <span className="mp-fila__meta">
                          {cancion.nombreArtista} · {formatearDuracion(cancion.duracionSegundos)}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="ui-btn ui-btn--danger-outline mp-fila__quitar"
                      onClick={() => quitar(cancion.idCancion)}
                      aria-label={`Quitar ${cancion.titulo} de la cola`}
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <div className="mp-barra">
          <div className="mp-video">
            {actual.youtubeId ? (
              <ReproductorYouTube
                youtubeId={actual.youtubeId}
                idCancion={actual.idCancion}
                titulo={`${actual.titulo} — ${actual.nombreArtista}`}
                onFin={alFin}
                onInterrumpida={alInterrumpida}
              />
            ) : (
              <p className="mp-sin-video" role="status">
                Sin video disponible para esta canción.
              </p>
            )}
          </div>

          <div className="mp-info">
            <span className="mp-titulo">{actual.titulo}</span>
            <span className="mp-meta">
              {actual.nombreArtista} · {formatearDuracion(actual.duracionSegundos)}
            </span>
          </div>

          <div className="mp-acciones">
            <button
              type="button"
              className="ui-btn"
              onClick={anterior}
              disabled={indice <= 0}
              aria-label="Pista anterior de la cola"
            >
              Anterior
            </button>
            <button
              type="button"
              className="ui-btn"
              onClick={siguiente}
              disabled={indice >= cola.length - 1}
              aria-label="Pista siguiente de la cola"
            >
              Siguiente
            </button>
            <button
              type="button"
              className="ui-btn"
              onClick={() => setColaAbierta((v) => !v)}
              aria-expanded={colaAbierta}
            >
              Cola ({cola.length})
            </button>
            <button
              type="button"
              className="ui-btn"
              onClick={() => {
                setColaAbierta(false)
                quitar(actual.idCancion)
              }}
              aria-label={`Quitar ${actual.titulo} y detener la reproducción`}
            >
              Quitar
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
