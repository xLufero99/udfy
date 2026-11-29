import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/authContext.js'
import { useCola } from '../../components/cola/colaContext.js'
import { AsyncContent, EmptyState, Pagination, SkeletonList } from '../../components/ui'
import { listarGeneros } from '../../services/generos.js'
import { cancionesPorGenero } from '../../services/canciones.js'
import { formatearDuracion } from '../../utils/format.js'
import '../admin/admin.css'
import './reproductorPage.css'

const PAGE_SIZE = 10

/**
 * N4/N5/N6 · Catálogo para escuchar con registro de reproducciones.
 * Ruta: /reproductor, cualquier rol autenticado. La reproducción ocurre
 * en el mini-player fijo (components/cola): esta página alimenta la
 * cola y el registro (POST /api/reproducciones, solo OYENTE) lo hacen
 * los eventos del mini-player al terminar o cambiar de pista.
 */
export default function ReproductorPage() {
  const { rol } = useAuth()
  const esOyente = rol === 'OYENTE'
  const { actual, encolar, reproducirAhora, estaEnCola } = useCola()

  const [generos, setGeneros] = useState(null)
  const [errorGeneros, setErrorGeneros] = useState(null)
  const [recargasGeneros, setRecargasGeneros] = useState(0)

  const [idGenero, setIdGenero] = useState('')
  const [pageData, setPageData] = useState(null)
  const [pagina, setPagina] = useState(0)
  const [cargandoCanciones, setCargandoCanciones] = useState(false)
  const [errorCanciones, setErrorCanciones] = useState(null)
  const [recargasCanciones, setRecargasCanciones] = useState(0)

  useEffect(() => {
    let activo = true
    listarGeneros()
      .then((datos) => {
        if (!activo) return
        setGeneros(Array.isArray(datos) ? datos : [])
        setErrorGeneros(null)
      })
      .catch((err) => {
        if (!activo) return
        setErrorGeneros(err)
        setGeneros(null)
      })
    return () => {
      activo = false
    }
  }, [recargasGeneros])

  useEffect(() => {
    if (!idGenero) return undefined
    let activo = true
    cancionesPorGenero(idGenero, pagina, PAGE_SIZE)
      .then((datos) => {
        if (!activo) return
        setPageData(datos)
        setCargandoCanciones(false)
      })
      .catch((err) => {
        if (!activo) return
        setErrorCanciones(err)
        setCargandoCanciones(false)
      })
    return () => {
      activo = false
    }
  }, [idGenero, pagina, recargasCanciones])

  function recargarCanciones(nuevaPagina = pagina) {
    setCargandoCanciones(true)
    setErrorCanciones(null)
    if (nuevaPagina === pagina) setRecargasCanciones((n) => n + 1)
    else setPagina(nuevaPagina)
  }

  const canciones = pageData?.content ?? []

  return (
    <main className="adm-page">
      <header className="adm-header">
        <h1>Reproductor</h1>
        <p>
          Elige un género y una canción: se reproduce en el mini-player fijo y sigue sonando cuando
          navegas a otra pantalla.
        </p>
        {esOyente ? (
          <p className="adm-hint">
            Registramos la reproducción automáticamente al terminar la canción o al cambiar de
            pista.
          </p>
        ) : (
          <p className="adm-hint">Las reproducciones se registran solo para cuentas OYENTE.</p>
        )}
      </header>

      <section className="adm-panel">
        <AsyncContent
          loading={generos === null && !errorGeneros}
          error={errorGeneros}
          isEmpty={(generos ?? []).length === 0}
          onRetry={() => setRecargasGeneros((n) => n + 1)}
          skeleton={<SkeletonList rows={3} avatar={false} label="Cargando géneros…" />}
          empty={<EmptyState title="Sin géneros" message="Aún no hay géneros en el catálogo." />}
        >
          <div className="adm-field">
            <label className="adm-label" htmlFor="drp-genero">
              Género
            </label>
            <select
              id="drp-genero"
              className="adm-input"
              value={idGenero}
              onChange={(e) => {
                setPagina(0)
                setCargandoCanciones(true)
                setErrorCanciones(null)
                setIdGenero(e.target.value)
              }}
            >
              <option value="">Elige un género</option>
              {(generos ?? []).map((genero) => (
                <option key={genero.idGenero} value={genero.idGenero}>
                  {genero.nombre}
                </option>
              ))}
            </select>
          </div>
        </AsyncContent>
      </section>

      <section className="adm-panel" aria-labelledby="drp-canciones-titulo">
        <div className="adm-toolbar">
          <h2 id="drp-canciones-titulo">Canciones</h2>
          {!cargandoCanciones && !errorCanciones && pageData && (
            <span className="adm-count">{pageData.totalElements} en total</span>
          )}
        </div>

        {!idGenero ? (
          <EmptyState
            title="Elige un género"
            message="Selecciona un género arriba para listar sus canciones."
          />
        ) : (
          <AsyncContent
            loading={cargandoCanciones}
            error={errorCanciones}
            isEmpty={canciones.length === 0}
            onRetry={() => recargarCanciones()}
            skeleton={<SkeletonList rows={5} avatar={false} label="Cargando canciones…" />}
            empty={
              <EmptyState
                title="Sin canciones"
                message="Este género todavía no tiene canciones."
              />
            }
          >
            <ul className="drp-lista">
              {canciones.map((cancion) => {
                const sonando = actual?.idCancion === cancion.idCancion
                const enCola = estaEnCola(cancion.idCancion)
                return (
                  <li key={cancion.idCancion} className="drp-fila">
                    <div className="drp-info">
                      <span className="drp-titulo">{cancion.titulo}</span>
                      <span className="drp-meta">
                        {cancion.nombreArtista} · {formatearDuracion(cancion.duracionSegundos)}
                      </span>
                    </div>
                    <div className="drp-acciones">
                      <button
                        type="button"
                        className="ui-btn ui-btn--primary"
                        aria-pressed={sonando}
                        aria-label={`Reproducir ${cancion.titulo}`}
                        onClick={() => reproducirAhora(cancion)}
                      >
                        {sonando ? 'Sonando' : 'Reproducir'}
                      </button>
                      <button
                        type="button"
                        className="ui-btn"
                        disabled={enCola}
                        aria-label={`Encolar ${cancion.titulo}`}
                        onClick={() => encolar(cancion)}
                      >
                        {enCola ? 'En cola' : 'Encolar'}
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
            <Pagination page={pageData} onPageChange={(p) => recargarCanciones(p)} disabled={cargandoCanciones} />
          </AsyncContent>
        )}
      </section>
    </main>
  )
}
