import { useCallback, useEffect, useMemo, useState } from 'react'
import { checkHealth, ServerStatusContext } from './serverStatus.js'
import '../ui/ui.css'
import './server.css'

function wait(ms, signal) {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      resolve()
    })
  })
}

/**
 * Comprueba que el backend esté despierto (GET /api/health) antes de mostrar la app.
 *
 * - Si responde rápido, la app aparece directamente.
 * - Si tarda (el servidor de Railway estaba dormido), muestra "Despertando el servidor…"
 *   y reintenta cada `retryDelayMs` hasta `maxWaitMs`.
 * - Si no responde en ese tiempo, muestra "Servidor no disponible" con botón Reintentar.
 *
 * Envuelve la app en main.jsx, así se ejecuta antes del login.
 */
export function ServerGate({ children, maxWaitMs = 90000, retryDelayMs = 3000, slowAfterMs = 1500 }) {
  const [status, setStatus] = useState('checking') // checking | waking | up | down
  const [elapsed, setElapsed] = useState(0)
  const [runId, setRunId] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const start = Date.now()

    const slowTimer = setTimeout(() => {
      setStatus((s) => (s === 'checking' ? 'waking' : s))
    }, slowAfterMs)
    const clock = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000))
    }, 1000)

    function finish(result) {
      clearTimeout(slowTimer)
      clearInterval(clock)
      setStatus(result)
    }

    async function run() {
      while (!controller.signal.aborted) {
        const ok = await checkHealth({ signal: controller.signal })
        if (controller.signal.aborted) return
        if (ok) return finish('up')

        setStatus('waking')
        if (Date.now() - start + retryDelayMs >= maxWaitMs) return finish('down')
        await wait(retryDelayMs, controller.signal)
      }
    }

    run()

    return () => {
      controller.abort()
      clearTimeout(slowTimer)
      clearInterval(clock)
    }
  }, [runId, maxWaitMs, retryDelayMs, slowAfterMs])

  const recheck = useCallback(() => {
    setStatus('checking')
    setElapsed(0)
    setRunId((n) => n + 1)
  }, [])

  const value = useMemo(() => ({ status, recheck }), [status, recheck])

  if (status === 'up') {
    return <ServerStatusContext.Provider value={value}>{children}</ServerStatusContext.Provider>
  }

  if (status === 'checking') {
    // Primer segundo y medio: pantalla neutra para no parpadear si el servidor ya está despierto.
    return (
      <div className="srv-screen" role="status" aria-live="polite">
        <span className="ui-sr-only">Conectando con el servidor…</span>
      </div>
    )
  }

  if (status === 'waking') {
    const progress = Math.min(100, Math.round((elapsed * 1000 * 100) / maxWaitMs))
    return (
      <div className="srv-screen">
        <div className="srv-card" role="status" aria-live="polite">
          <div className="srv-equalizer" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <h1 className="srv-title">Despertando el servidor…</h1>
          <p className="srv-text">
            El servidor se duerme cuando nadie lo usa. Puede tardar hasta un minuto en arrancar.
          </p>
          <div
            className="srv-progress"
            role="progressbar"
            aria-label="Tiempo de espera"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div className="srv-progress__bar" style={{ width: `${progress}%` }} />
          </div>
          <p className="srv-elapsed">{elapsed} s</p>
        </div>
      </div>
    )
  }

  return (
    <div className="srv-screen">
      <div className="srv-card" role="alert">
        <span className="srv-icon" aria-hidden="true">
          🔌
        </span>
        <h1 className="srv-title">Servidor no disponible</h1>
        <p className="srv-text">
          No pudimos conectar con UDfy. Revisa tu conexión a internet o inténtalo de nuevo en unos minutos.
        </p>
        <button type="button" className="ui-btn ui-btn--primary" onClick={recheck}>
          Reintentar
        </button>
      </div>
    </div>
  )
}
