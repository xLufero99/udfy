import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AsyncContent, EmptyState, ErrorState, Pagination, SkeletonList, useToast } from '../../components/ui'
import { actualizarCancion, cancionesPorArtista, mensajeErrorCancion } from '../../services/canciones.js'
import { listarGeneros } from '../../services/generos.js'
import { leerClaims } from '../../services/http.js'
import { ROUTES } from '../../rutas.js'
import { formatearDuracion, formatearFechaCorta, miniaturaYoutube } from '../../utils/format.js'
import CancionForm from './CancionForm.jsx'
import { cancionAFormulario } from './cancionFormulario.js'
import '../admin/admin.css'
import './artista.css'

const PAGE_SIZE = 10

/**
 * A5 · Mis canciones y formulario para editar canción.
 * Ruta sugerida (N3): /mis-canciones, solo rol ARTISTA.
 *
 * La edición se abre en esta misma página con los datos de la lista,
 * porque el backend no tiene GET /api/canciones/{id}.
 */
export default function MisCancionesPage() {
  const toast = useToast()
  const idArtista = leerClaims()?.id_artista ?? null

  const [pageData, setPageData] = useState(null)
  const [generos, setGeneros] = useState([])
  const [pagina, setPagina] = useState(0)
  const [loading, setLoading] = useState(idArtista != null)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)
  const [editando, setEditando] = useState(null)
  const editorRef = useRef(null)

  useEffect(() => {
    if (idArtista == null) return undefined
    let activo = true
    Promise.all([cancionesPorArtista(idArtista, pagina, PAGE_SIZE), listarGeneros()])
      .then(([datos, listaGeneros]) => {
        if (!activo) return
        setPageData(datos)
        setGeneros(Array.isArray(listaGeneros) ? listaGeneros : [])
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
  }, [idArtista, pagina, recargas])

  useEffect(() => {
    if (editando) editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [editando])

  if (idArtista == null) {
    return (
      <main className="adm-page">
        <ErrorState title="Solo para artistas" error="Inicia sesión con una cuenta de artista para ver tus canciones." />
      </main>
    )
  }

  function recargar(nuevaPagina = pagina) {
    setLoading(true)
    setError(null)
    setEditando(null)
    if (nuevaPagina === pagina) setRecargas((n) => n + 1)
    else setPagina(nuevaPagina)
  }

  async function onGuardar(body) {
    try {
      const actualizada = await actualizarCancion(editando.idCancion, body)
      setPageData((data) => ({
        ...data,
        content: data.content.map((c) => (c.idCancion === actualizada.idCancion ? actualizada : c)),
      }))
      setEditando(null)
      toast.success(`"${actualizada.titulo}" actualizada`)
    } catch (err) {
      toast.error(mensajeErrorCancion(err))
    }
  }

  const canciones = pageData?.content ?? []

  return (
    <main className="adm-page">
      <header className="adm-header adm-toolbar">
        <div>
          <h1>Mis canciones</h1>
          <p>Revisa y edita las canciones que has publicado.</p>
        </div>
        <Link className="ui-btn ui-btn--primary art-link-btn" to={ROUTES.nuevaCancion}>
          + Nueva canción
        </Link>
      </header>

      {editando && (
        <section ref={editorRef} aria-labelledby="editar-titulo" className="art-editor">
          <h2 id="editar-titulo" className="art-editor__titulo">
            Editar “{editando.titulo}”
          </h2>
          <CancionForm
            key={editando.idCancion}
            idForm={`editar-cancion-${editando.idCancion}`}
            valoresIniciales={cancionAFormulario(editando)}
            generos={generos}
            submitLabel="Guardar cambios"
            enviandoLabel="Guardando…"
            exigirCambios
            onSubmit={onGuardar}
            onCancel={() => setEditando(null)}
          />
        </section>
      )}

      <section className="adm-panel" aria-labelledby="lista-canciones-titulo">
        <div className="adm-toolbar">
          <h2 id="lista-canciones-titulo">Publicadas</h2>
          {!loading && !error && pageData && <span className="adm-count">{pageData.totalElements} en total</span>}
        </div>

        <AsyncContent
          loading={loading}
          error={error}
          isEmpty={canciones.length === 0}
          onRetry={() => recargar()}
          skeleton={<SkeletonList rows={5} label="Cargando tus canciones…" />}
          empty={
            <EmptyState
              icon="🎶"
              title="Aún no has publicado canciones"
              message="Sube tu primera canción con un link de YouTube."
              action={
                <Link className="ui-btn ui-btn--primary art-link-btn" to={ROUTES.nuevaCancion}>
                  Publicar canción
                </Link>
              }
            />
          }
        >
          <ul className="adm-list">
            {canciones.map((cancion) => (
              <li
                key={cancion.idCancion}
                className={`adm-row art-cancion ${editando?.idCancion === cancion.idCancion ? 'adm-row--editing' : ''}`}
              >
                <img
                  className="art-thumb"
                  src={miniaturaYoutube(cancion.youtubeId)}
                  alt=""
                  loading="lazy"
                  width={96}
                  height={54}
                />
                <div className="adm-row__name">
                  <div>{cancion.titulo}</div>
                  <div className="adm-row__meta">
                    {[
                      cancion.nombreGenero,
                      formatearDuracion(cancion.duracionSegundos),
                      formatearFechaCorta(cancion.fechaLanzamiento),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
                <div className="adm-row__actions">
                  <button
                    type="button"
                    className="ui-btn"
                    onClick={() => setEditando(cancion)}
                    disabled={editando?.idCancion === cancion.idCancion}
                    aria-label={`Editar ${cancion.titulo}`}
                  >
                    Editar
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={pageData} onPageChange={(p) => recargar(p)} disabled={loading} />
        </AsyncContent>
      </section>
    </main>
  )
}
