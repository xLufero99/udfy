import { useState } from 'react'
import { CANCIONES_DEMO } from '../../data/cancionesDemo.js'
import { miniaturaYoutube } from '../../utils/format.js'
import { extraerYoutubeId } from '../../utils/youtube.js'
import { VistaPrevia30s } from './VistaPrevia30s.jsx'
import './vistaPrevia.css'

const CANCIONES = CANCIONES_DEMO.map((c) => ({ ...c, youtubeId: extraerYoutubeId(c.link) })).filter(
  (c) => c.titulo && c.youtubeId,
)

/**
 * D10 · "Prueba UDfy": canciones de muestra con 30 segundos de vista previa
 * para visitantes sin sesión. Solo un reproductor activo a la vez.
 */
export function VistaPreviaPublica() {
  const [activaId, setActivaId] = useState(null)

  if (CANCIONES.length === 0) return null

  return (
    <section className="vp-seccion" aria-labelledby="vp-titulo">
      <h2 id="vp-titulo">Prueba UDfy: escucha 30 segundos</h2>
      <p>Elige una canción y escucha un adelanto antes de crear tu cuenta.</p>

      <ul className="vp-lista">
        {CANCIONES.map((cancion) => {
          const activa = activaId === cancion.id
          return (
            <li key={cancion.id} className="vp-tarjeta">
              <img
                className="vp-miniatura"
                src={miniaturaYoutube(cancion.youtubeId)}
                alt=""
                loading="lazy"
                width="320"
                height="180"
              />
              <div className="vp-cuerpo">
                <span className="vp-nombre">{cancion.titulo}</span>
                <span className="vp-artista">{cancion.artista}</span>
              </div>
              <button
                type="button"
                className={activa ? 'ui-btn' : 'ui-btn ui-btn--primary'}
                aria-pressed={activa}
                onClick={() => setActivaId(activa ? null : cancion.id)}
              >
                {/* El nombre accesible empieza por el texto visible (control por voz) y añade la canción. */}
                {activa ? 'Cerrar' : 'Escuchar 30 s'}
                <span className="ui-sr-only">
                  {activa ? ' la vista previa de ' : ' de '}
                  {cancion.titulo}
                </span>
              </button>
              {activa && (
                <div className="vp-reproductor">
                  <VistaPrevia30s youtubeId={cancion.youtubeId} titulo={cancion.titulo} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}