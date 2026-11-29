import { useCallback, useEffect, useRef, useState } from 'react'
import { EmptyState, ErrorState } from '../ui'
import { formatearDuracion } from '../../utils/format.js'
import './reproductor.css'

const ESTADO_YT = { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 }
const INTERVALO_PROGRESO_MS = 500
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

export default function ReproductorYouTube({ youtubeId, idCancion, titulo, onFin, onInterrumpida }) {
  const marcoRef = useRef(null)
  const playerRef = useRef(null)
  const intervaloRef = useRef(null)
  const onFinRef = useRef(onFin)
  const onInterrumpidaRef = useRef(onInterrumpida)
  const tituloRef = useRef(titulo)
  const progresoRef = useRef({ actual: 0, total: 0 })
  const terminoRef = useRef(false)

  const [youtubeIdActual, setYoutubeIdActual] = useState(youtubeId)
  const [estado, setEstado] = useState('cargando')
  const [error, setError] = useState(null)
  const [reproduciendo, setReproduciendo] = useState(false)
  const [progreso, setProgreso] = useState({ actual: 0, total: 0 })
  const [recargas, setRecargas] = useState(0)

  useEffect(() => {
    onFinRef.current = onFin
  }, [onFin])

  useEffect(() => {
    onInterrumpidaRef.current = onInterrumpida
  }, [onInterrumpida])

  useEffect(() => {
    tituloRef.current = titulo
  }, [titulo])

  if (youtubeIdActual !== youtubeId) {
    setYoutubeIdActual(youtubeId)
    setEstado('cargando')
    setError(null)
    setReproduciendo(false)
    setProgreso({ actual: 0, total: 0 })
  }

  const actualizarProgreso = useCallback(() => {
    const player = playerRef.current
    if (!player?.getCurrentTime) return
    const nuevo = { actual: player.getCurrentTime() ?? 0, total: player.getDuration?.() ?? 0 }
    progresoRef.current = nuevo
    setProgreso(nuevo)
  }, [])

  const detenerIntervalo = useCallback(() => {
    if (intervaloRef.current) {
      clearInterval(intervaloRef.current)
      intervaloRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!youtubeId) return undefined

    const marco = marcoRef.current
    const cancionId = idCancion
    let cancelado = false
    terminoRef.current = false

    cargarApiYouTube()
      .then((YT) => {
        if (cancelado || !marco) return

        const lienzo = document.createElement('div')
        marco.replaceChildren(lienzo)

        playerRef.current = new YT.Player(lienzo, {
          videoId: youtubeId,
          playerVars: { rel: 0, playsinline: 1 },
          events: {
            onReady: () => {
              if (cancelado) return
              playerRef.current.getIframe().title = tituloRef.current || 'Reproductor de video'
              setEstado('listo')
              actualizarProgreso()
            },
            onStateChange: (evento) => {
              if (cancelado) return
              const nuevo = evento.data

              if (nuevo === ESTADO_YT.PLAYING) {
                setReproduciendo(true)
                detenerIntervalo()
                intervaloRef.current = setInterval(actualizarProgreso, INTERVALO_PROGRESO_MS)
                return
              }

              setReproduciendo(false)
              detenerIntervalo()
              actualizarProgreso()

              if (nuevo === ESTADO_YT.ENDED) {
                terminoRef.current = true
                onFinRef.current?.(cancionId, progresoRef.current.actual)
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
      detenerIntervalo()

      if (!terminoRef.current && progresoRef.current.actual > 0) {
        onInterrumpidaRef.current?.(cancionId, progresoRef.current.actual)
      }

      try {
        playerRef.current?.destroy?.()
      } catch {
        return
      }
      playerRef.current = null
      if (marco) marco.replaceChildren()
    }
  }, [youtubeId, idCancion, recargas, actualizarProgreso, detenerIntervalo])

  if (!youtubeId) {
    return (
      <EmptyState
        title="Sin video disponible"
        message="Esta canción no tiene un video de YouTube asociado."
      />
    )
  }

  const total = progreso.total
  const listo = estado === 'listo'

  return (
    <div className="rep-bloque">
      <div className="rep-marco" data-estado={estado}>
        <div ref={marcoRef} className="rep-lienzo" />
        {estado === 'cargando' && (
          <div className="rep-cargando" role="status" aria-busy="true">
            <span className="ui-sr-only">Cargando el reproductor…</span>
          </div>
        )}
      </div>

      {estado === 'error' && (
        <ErrorState
          title="No se pudo cargar el reproductor"
          error={error}
          onRetry={() => setRecargas((n) => n + 1)}
        />
      )}

      <div className="rep-controles">
        <button
          type="button"
          className="ui-btn ui-btn--primary rep-boton"
          onClick={() => {
            const player = playerRef.current
            if (!player) return
            if (reproduciendo) player.pauseVideo()
            else player.playVideo()
          }}
          disabled={!listo}
          aria-label={reproduciendo ? 'Pausar' : 'Reproducir'}
        >
          {reproduciendo ? 'Pausar' : 'Reproducir'}
        </button>

        <input
          type="range"
          className="rep-rango"
          min={0}
          max={total > 0 ? total : 0}
          step={1}
          value={Math.min(progreso.actual, total || 0)}
          disabled={!listo || total <= 0}
          aria-label="Barra de progreso del video"
          onChange={(evento) => {
            const segundos = Number(evento.target.value)
            progresoRef.current = { ...progresoRef.current, actual: segundos }
            setProgreso((p) => ({ ...p, actual: segundos }))
            playerRef.current?.seekTo?.(segundos, true)
          }}
        />

        <span className="rep-tiempo">
          {formatearDuracion(progreso.actual) || '0:00'} / {formatearDuracion(total) || '0:00'}
        </span>
      </div>
    </div>
  )
}
