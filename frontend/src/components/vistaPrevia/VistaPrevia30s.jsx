import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../rutas.js'
import { ErrorState } from '../ui'
import { formatearDuracion } from '../../utils/format.js'
import './vistaPrevia.css'

const ESTADO_YT = { ENDED: 0, PLAYING: 1 }
const INTERVALO_MS = 250
const TIEMPO_CARGA_API_MS = 15000

let promesaApi = null

function cargarApiYouTube() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT)

  if (!promesaApi) {
    promesaApi = new Promise((resolve, reject) => {
      const previo = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previo === 'function') previo()
        resolve(window.YT)
      }

      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.onerror = () => reject(new Error('No se pudo cargar el reproductor de YouTube.'))
      document.head.append(script)

      setTimeout(() => {
        if (window.YT && window.YT.Player) resolve(window.YT)
        else reject(new Error('El reproductor de YouTube tardó demasiado en cargar.'))
      }, TIEMPO_CARGA_API_MS)
    }).catch((error) => {
      promesaApi = null
      throw error
    })
  }

  return promesaApi
}

/**
 * D10 · Vista previa de una canción: solo los primeros `segundos` (30 por defecto).
 * Sin controles de YouTube ni barra para saltar; al llegar al límite se pausa
 * e invita a iniciar sesión. No registra reproducciones.
 *
 * <VistaPrevia30s youtubeId="XXXXXXXXXXX" titulo="Mi canción" />
 */
export function VistaPrevia30s({ youtubeId, titulo, segundos = 30 }) {
  const marcoRef = useRef(null)
  const playerRef = useRef(null)
  const intervaloRef = useRef(null)

  const [estado, setEstado] = useState('cargando')
  const [error, setError] = useState(null)
  const [reproduciendo, setReproduciendo] = useState(false)
  const [transcurrido, setTranscurrido] = useState(0)
  const [terminada, setTerminada] = useState(false)
  const [recargas, setRecargas] = useState(0)

  useEffect(() => {
    const marco = marcoRef.current
    let cancelado = false

    function detener() {
      if (intervaloRef.current) {
        clearInterval(intervaloRef.current)
        intervaloRef.current = null
      }
    }

    function revisar() {
      const player = playerRef.current
      if (!player?.getCurrentTime) return
      const t = player.getCurrentTime() ?? 0
      if (t >= segundos) {
        player.pauseVideo()
        detener()
        setTranscurrido(segundos)
        setReproduciendo(false)
        setTerminada(true)
        return
      }
      setTranscurrido(t)
    }

    cargarApiYouTube()
      .then((YT) => {
        if (cancelado || !marco) return

        const lienzo = document.createElement('div')
        marco.replaceChildren(lienzo)

        playerRef.current = new YT.Player(lienzo, {
          videoId: youtubeId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            start: 0,
            end: segundos,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
          },
          events: {
            onReady: () => {
              if (cancelado) return
              playerRef.current.getIframe().title = titulo || 'Vista previa de la canción'
              setEstado('listo')
            },
            onStateChange: (evento) => {
              if (cancelado) return
              if (evento.data === ESTADO_YT.PLAYING) {
                setReproduciendo(true)
                setTerminada(false)
                detener()
                intervaloRef.current = setInterval(revisar, INTERVALO_MS)
                return
              }
              setReproduciendo(false)
              detener()
              if (evento.data === ESTADO_YT.ENDED) {
                setTranscurrido(segundos)
                setTerminada(true)
              }
            },
            onError: () => {
              if (cancelado) return
              setEstado('error')
              setError(new Error('El video no está disponible.'))
            },
          },
        })
      })
      .catch((err) => {
        if (cancelado) return
        setEstado('error')
        setError(err)
      })

    return () => {
      cancelado = true
      detener()
      try {
        playerRef.current?.destroy?.()
      } catch {
        return
      }
      playerRef.current = null
      if (marco) marco.replaceChildren()
    }
  }, [youtubeId, titulo, segundos, recargas])

  function alternar() {
    const player = playerRef.current
    if (!player) return
    if (reproduciendo) {
      player.pauseVideo()
      return
    }
    if (terminada) {
      player.seekTo(0, true)
      setTranscurrido(0)
      setTerminada(false)
    }
    player.playVideo()
  }

  const etiqueta = reproduciendo ? 'Pausar' : terminada ? 'Escuchar de nuevo' : 'Reproducir'

  return (
    <div className="vp-bloque">
      <div className="vp-marco" data-estado={estado}>
        <div ref={marcoRef} className="vp-lienzo" />
      </div>

      {estado === 'error' && (
        <ErrorState
          title="No se pudo cargar la vista previa"
          error={error}
          onRetry={() => {
            setEstado('cargando')
            setError(null)
            setRecargas((n) => n + 1)
          }}
        />
      )}

      <div className="vp-controles">
        <button
          type="button"
          className="ui-btn ui-btn--primary"
          onClick={alternar}
          disabled={estado !== 'listo'}
        >
          {etiqueta}
        </button>
        <progress
          className="vp-progreso"
          max={segundos}
          value={transcurrido}
          aria-label="Progreso de la vista previa"
        />
        <span className="vp-tiempo">
            {formatearDuracion(transcurrido)} / {formatearDuracion(segundos)}
        </span>
      </div>

      {terminada && (
        <p className="vp-fin" role="status">
          Terminó la vista previa de {segundos} segundos.{' '}
          <Link to={ROUTES.login}>Inicia sesión</Link> o{' '}
          <Link to={ROUTES.registroOyente}>crea tu cuenta</Link> para escuchar la canción completa.
        </p>
      )}
    </div>
  )
}