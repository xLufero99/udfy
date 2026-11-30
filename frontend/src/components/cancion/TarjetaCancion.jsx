import { useState } from 'react'
import { formatearDuracion, formatearFechaCorta, miniaturaYoutube } from '../../utils/format.js'
import { useCola } from '../cola/colaContext.js'
import './tarjetaCancion.css'

/**
 * Tarjeta de una canción (CancionResponse) con "Reproducir" y "Encolar".
 * Usa la cola de reproducción compartida (N6).
 *
 * <TarjetaCancion cancion={cancion} />
 */
export function TarjetaCancion({ cancion }) {
  const { actual, encolar, reproducirAhora, estaEnCola } = useCola()
  const sonando = actual?.idCancion === cancion.idCancion
  const enCola = estaEnCola(cancion.idCancion)
  const [miniaturaFallida, setMiniaturaFallida] = useState(null)
  const mostrarMiniatura = Boolean(cancion.youtubeId) && miniaturaFallida !== cancion.youtubeId

  return (
    <article className="tc-tarjeta">
            {mostrarMiniatura ? (
        <img
          className="tc-miniatura"
          src={miniaturaYoutube(cancion.youtubeId)}
          alt=""
          loading="lazy"
          width="320"
          height="180"
          onError={() => setMiniaturaFallida(cancion.youtubeId)}
        />
      ) : (
        <div className="tc-miniatura tc-miniatura--vacia">
          {cancion.youtubeId ? 'Miniatura no disponible' : 'Sin video disponible'}
        </div>
      )}

      <div className="tc-cuerpo">
        <h3 className="tc-titulo">{cancion.titulo}</h3>
        <p className="tc-artista">{cancion.nombreArtista}</p>
        <p className="tc-meta">
          <span className="tc-chip">{cancion.nombreGenero}</span>
          <span>{formatearDuracion(cancion.duracionSegundos)}</span>
          <span>{formatearFechaCorta(cancion.fechaLanzamiento)}</span>
        </p>
      </div>

      <div className="tc-acciones">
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
          aria-label={`Encolar ${cancion.titulo}`}
          disabled={enCola}
          onClick={() => encolar(cancion)}
        >
          {enCola ? 'En cola' : 'Encolar'}
        </button>
      </div>
    </article>
  )
}