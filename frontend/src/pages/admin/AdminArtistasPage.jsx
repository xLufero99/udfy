import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AsyncContent,
  ConfirmDialog,
  EmptyState,
  getErrorMessage,
  Pagination,
  SkeletonList,
  useToast,
} from '../../components/ui'
import { eliminarArtista, listarArtistas, mensajeErrorEliminarArtista } from '../../services/artistas.js'
import { listarGeneros } from '../../services/generos.js'
import './admin.css'

const PAGE_SIZE = 10

const normalizar = (texto) => (texto ?? '').trim().toLocaleLowerCase('es')

/**
 * A7 · Admin: listar artistas y eliminarlos con modal de confirmación.
 * Ruta sugerida (N3): /artistas/admin, solo rol ADMIN.
 */
export default function AdminArtistasPage() {
  const toast = useToast()

  const [artistas, setArtistas] = useState([])
  const [generos, setGeneros] = useState({}) // idGenero → nombre
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)

  const [filtro, setFiltro] = useState('')
  const [pagina, setPagina] = useState(0)

  const [aEliminar, setAEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [errorModal, setErrorModal] = useState('')

  useEffect(() => {
    let activo = true
    // Los géneros solo sirven para mostrar el nombre: si fallan, la lista se muestra igual.
    Promise.allSettled([listarArtistas(), listarGeneros()]).then(([resArtistas, resGeneros]) => {
      if (!activo) return
      if (resGeneros.status === 'fulfilled' && Array.isArray(resGeneros.value)) {
        setGeneros(Object.fromEntries(resGeneros.value.map((g) => [g.idGenero, g.nombre])))
      }
      if (resArtistas.status === 'fulfilled') {
        setArtistas(Array.isArray(resArtistas.value) ? resArtistas.value : [])
      } else {
        setError(resArtistas.reason)
      }
      setLoading(false)
    })
    return () => {
      activo = false
    }
  }, [recargas])

  const cargar = useCallback(() => {
    setLoading(true)
    setError(null)
    setRecargas((n) => n + 1)
  }, [])

  const filtrados = useMemo(() => {
    const f = normalizar(filtro)
    return [...artistas]
      .filter((a) => !f || normalizar(a.nombre).includes(f) || normalizar(a.pais).includes(f))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  }, [artistas, filtro])

  const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE))
  const paginaActual = Math.min(pagina, totalPages - 1)
  const visibles = filtrados.slice(paginaActual * PAGE_SIZE, (paginaActual + 1) * PAGE_SIZE)
  const pageInfo = {
    number: paginaActual,
    totalPages,
    totalElements: filtrados.length,
    size: PAGE_SIZE,
    numberOfElements: visibles.length,
  }

  function abrirModal(artista) {
    setAEliminar(artista)
    setErrorModal('')
  }

  function cerrarModal() {
    setAEliminar(null)
    setErrorModal('')
  }

  async function confirmarEliminar() {
    const artista = aEliminar
    setEliminando(true)
    try {
      await eliminarArtista(artista.idArtista)
      setArtistas((list) => list.filter((a) => a.idArtista !== artista.idArtista))
      cerrarModal()
      toast.success(`${artista.nombre} fue eliminado`)
    } catch (err) {
      if (err?.message === 'Artista no encontrado') {
        setArtistas((list) => list.filter((a) => a.idArtista !== artista.idArtista))
      }
      setErrorModal(getErrorMessage(mensajeErrorEliminarArtista(err, artista.nombre)))
    } finally {
      setEliminando(false)
    }
  }

  return (
    <main className="adm-page">
      <header className="adm-header">
        <h1>Artistas</h1>
        <p>Consulta los artistas registrados y elimina los que ya no deban estar en el catálogo.</p>
      </header>

      <section className="adm-panel" aria-labelledby="lista-artistas-titulo">
        <div className="adm-toolbar">
          <h2 id="lista-artistas-titulo">Todos los artistas</h2>
          {!loading && !error && <span className="adm-count">{artistas.length} en total</span>}
        </div>

        <div className="adm-field">
          <label className="adm-label" htmlFor="buscar-artista">
            Buscar
          </label>
          <input
            id="buscar-artista"
            type="search"
            className="adm-input"
            value={filtro}
            placeholder="Filtrar por nombre o país"
            onChange={(e) => {
              setFiltro(e.target.value)
              setPagina(0)
            }}
          />
        </div>

        <AsyncContent
          loading={loading}
          error={error}
          isEmpty={filtrados.length === 0}
          onRetry={cargar}
          skeleton={<SkeletonList rows={5} label="Cargando artistas…" />}
          empty={
            artistas.length === 0 ? (
              <EmptyState
                icon="🎤"
                title="Aún no hay artistas"
                message="Los artistas aparecen aquí cuando se registran."
              />
            ) : (
              <EmptyState icon="🔍" title="Sin resultados" message={`Ningún artista coincide con "${filtro}".`} />
            )
          }
        >
          <ul className="adm-list">
            {visibles.map((artista) => (
              <li key={artista.idArtista} className="adm-row">
                <span className="adm-row__id">#{artista.idArtista}</span>
                <div className="adm-row__name">
                  <div>{artista.nombre}</div>
                  <div className="adm-row__meta">
                    {[
                      artista.pais,
                      artista.edad != null ? `${artista.edad} años` : null,
                      generos[artista.idGenero] ?? `Género #${artista.idGenero}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
                <div className="adm-row__actions">
                  <button
                    type="button"
                    className="ui-btn ui-btn--danger-outline"
                    onClick={() => abrirModal(artista)}
                    aria-label={`Eliminar ${artista.nombre}`}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={pageInfo} onPageChange={setPagina} />
        </AsyncContent>
      </section>

      <ConfirmDialog
        open={aEliminar !== null}
        title="¿Eliminar artista?"
        confirmLabel="Sí, eliminar"
        danger
        loading={eliminando}
        error={errorModal}
        onConfirm={confirmarEliminar}
        onCancel={cerrarModal}
      >
        <p>
          Vas a eliminar a <strong>{aEliminar?.nombre}</strong>. Esta acción no se puede deshacer.
        </p>
        <p>Solo se pueden eliminar artistas que no tengan canciones.</p>
      </ConfirmDialog>
    </main>
  )
}
