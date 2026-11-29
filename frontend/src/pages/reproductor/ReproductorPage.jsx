import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/authContext.js'
import ReproductorYouTube from '../../components/reproductor/ReproductorYouTube.jsx'
import { AsyncContent, EmptyState, Pagination, SkeletonList, useToast } from '../../components/ui'
import { listarGeneros } from '../../services/generos.js'
import { cancionesPorGenero } from '../../services/canciones.js'
import { aMinutos, mensajeErrorReproduccion, registrarReproduccion } from '../../services/reproducciones.js'
import { formatearDuracion } from '../../utils/format.js'
import '../admin/admin.css'
import './reproductorPage.css'

const PAGE_SIZE = 10

/**
 * N4/N5 · Reproductor con registro de reproducciones.
 * Ruta: /reproductor, cualquier rol autenticado. El registro en
 * POST /api/reproducciones (N5) se hace al terminar la canción o al
 * cambiar de pista; solo para cuentas OYENTE.
 */
export default function ReproductorPage() {
  const toast = useToast()
  const { rol } = useAuth()
  const esOyente = rol === 'OYENTE'

  const [generos, setGeneros] = useState(null)
  const [errorGeneros, setErrorGeneros] = useState(null)
  const [recargasGeneros, setRecargasGeneros] = useState(0)

  const [idGenero, setIdGenero] = useState('')
  const [pageData, setPageData] = useState(null)
  const [pagina, setPagina] = useState(0)
  const [cargandoCanciones, setCargandoCanciones] = useState(false)
  const [errorCanciones, setErrorCanciones] = useState(null)
  const [recargasCanciones, setRecargasCanciones] = useState(0)

  const [seleccionada, setSeleccionada] = useState(null)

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

  async function registrar(idCancion, segundos, completada) {
    if (!esOyente || !idCancion || !(segundos > 0)) return
    const minutos = aMinutos(segundos)
    try {
      const respuesta = await registrarReproduccion({ idCancion, minutosReproducidos: minutos, completada })
      toast.success(
        `Reproducción registrada (#${respuesta?.idReproduccion ?? '—'}) · ${minutos} min${completada ? ' · completada' : ''}`,
      )
    } catch (error) {
      toast.error(mensajeErrorReproduccion(error))
    }
  }

  function recargarCanciones(nuevaPagina = pagina) {
    setSeleccionada(null)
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
          Elige un género y una canción: el reproductor usa el iframe oficial de YouTube con play,
          pausa, barra de progreso y aviso de fin.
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
                setSeleccionada(null)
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

      {seleccionada && (
        <section className="adm-panel" aria-label="Reproduciendo">
          <p className="adm-hint">
            Sonando: <strong>{seleccionada.titulo}</strong> · {seleccionada.nombreArtista} ·{' '}
            {formatearDuracion(seleccionada.duracionSegundos)}
          </p>
          <ReproductorYouTube
            youtubeId={seleccionada.youtubeId}
            idCancion={seleccionada.idCancion}
            titulo={`${seleccionada.titulo} — ${seleccionada.nombreArtista}`}
            onFin={(idCancion, segundos) => registrar(idCancion, segundos, true)}
            onInterrumpida={(idCancion, segundos) => registrar(idCancion, segundos, false)}
          />
        </section>
      )}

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
              {canciones.map((cancion) => (
                <li key={cancion.idCancion} className="drp-fila">
                  <div className="drp-info">
                    <span className="drp-titulo">{cancion.titulo}</span>
                    <span className="drp-meta">
                      {cancion.nombreArtista} · {formatearDuracion(cancion.duracionSegundos)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="ui-btn"
                    aria-pressed={seleccionada?.idCancion === cancion.idCancion}
                    aria-label={`Reproducir ${cancion.titulo}`}
                    onClick={() => setSeleccionada(cancion)}
                  >
                    {seleccionada?.idCancion === cancion.idCancion ? 'Sonando' : 'Escuchar'}
                  </button>
                </li>
              ))}
            </ul>
            <Pagination page={pageData} onPageChange={(p) => recargarCanciones(p)} disabled={cargandoCanciones} />
          </AsyncContent>
        )}
      </section>
    </main>
  )
}
