import { useCallback, useEffect, useMemo, useState } from 'react'
import { AsyncContent, EmptyState, Pagination, SkeletonList, useToast } from '../../components/ui'
import { actualizarGenero, crearGenero, listarGeneros, mensajeErrorGenero } from '../../services/generos.js'
import './admin.css'

const PAGE_SIZE = 10
const MAX_LENGTH = 100

const normalizar = (texto) => texto.trim().toLocaleLowerCase('es')

/** Devuelve un mensaje de error o '' si el nombre es válido. */
function validarNombre(nombre, generos, idActual = null) {
  const limpio = nombre.trim()
  if (!limpio) return 'Escribe un nombre.'
  if (limpio.length > MAX_LENGTH) return `Máximo ${MAX_LENGTH} caracteres.`
  const repetido = generos.some(
    (g) => g.idGenero !== idActual && normalizar(g.nombre) === normalizar(limpio),
  )
  if (repetido) return 'Ya existe un género con ese nombre.'
  return ''
}

/**
 * A6 · Admin: crear, listar y editar géneros.
 * Ruta sugerida (N3): /generos/admin, solo rol ADMIN.
 */
export default function AdminGenerosPage() {
  const toast = useToast()

  const [generos, setGeneros] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [nuevo, setNuevo] = useState('')
  const [nuevoError, setNuevoError] = useState('')
  const [creando, setCreando] = useState(false)

  const [editId, setEditId] = useState(null)
  const [editNombre, setEditNombre] = useState('')
  const [editError, setEditError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [filtro, setFiltro] = useState('')
  const [pagina, setPagina] = useState(0)

  const [recargas, setRecargas] = useState(0)

  useEffect(() => {
    let activo = true
    listarGeneros()
      .then((data) => {
        if (!activo) return
        setGeneros(Array.isArray(data) ? data : [])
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
  }, [recargas])

  const cargar = useCallback(() => {
    setLoading(true)
    setError(null)
    setRecargas((n) => n + 1)
  }, [])

  const filtrados = useMemo(() => {
    const f = normalizar(filtro)
    return [...generos]
      .filter((g) => !f || normalizar(g.nombre).includes(f))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  }, [generos, filtro])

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

  async function onCrear(event) {
    event.preventDefault()
    const msg = validarNombre(nuevo, generos)
    setNuevoError(msg)
    if (msg) return

    setCreando(true)
    try {
      const creado = await crearGenero(nuevo.trim())
      setGeneros((list) => [...list, creado])
      setNuevo('')
      toast.success(`Género "${creado.nombre}" creado`)
    } catch (err) {
      toast.error(mensajeErrorGenero(err))
    } finally {
      setCreando(false)
    }
  }

  function empezarEdicion(genero) {
    setEditId(genero.idGenero)
    setEditNombre(genero.nombre)
    setEditError('')
  }

  function cancelarEdicion() {
    setEditId(null)
    setEditNombre('')
    setEditError('')
  }

  async function onGuardar(event, genero) {
    event.preventDefault()
    // Enter sin cambios: no hace nada (Escape o "Cancelar" cierran la edición)
    if (editNombre.trim() === genero.nombre) return
    const msg = validarNombre(editNombre, generos, genero.idGenero)
    setEditError(msg)
    if (msg) return

    setGuardando(true)
    try {
      const actualizado = await actualizarGenero(genero.idGenero, editNombre.trim())
      setGeneros((list) => list.map((g) => (g.idGenero === actualizado.idGenero ? actualizado : g)))
      cancelarEdicion()
      toast.success('Género actualizado')
    } catch (err) {
      toast.error(mensajeErrorGenero(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <main className="adm-page">
      <header className="adm-header">
        <h1>Géneros</h1>
        <p>Crea y edita los géneros musicales del catálogo.</p>
      </header>

      <section className="adm-panel" aria-labelledby="nuevo-genero-titulo">
        <h2 id="nuevo-genero-titulo">Nuevo género</h2>
        <form className="adm-form adm-form--labeled" onSubmit={onCrear} noValidate>
          <div className="adm-field">
            <label className="adm-label" htmlFor="nuevo-genero">
              Nombre
            </label>
            <input
              id="nuevo-genero"
              className="adm-input"
              value={nuevo}
              maxLength={MAX_LENGTH}
              placeholder="Ej. Salsa"
              autoComplete="off"
              aria-invalid={nuevoError ? 'true' : undefined}
              aria-describedby={nuevoError ? 'nuevo-genero-error' : undefined}
              onChange={(e) => {
                setNuevo(e.target.value)
                if (nuevoError) setNuevoError('')
              }}
              disabled={creando}
            />
            {nuevoError && (
              <p id="nuevo-genero-error" className="adm-field-error">
                {nuevoError}
              </p>
            )}
          </div>
          <button type="submit" className="ui-btn ui-btn--primary" disabled={creando || loading}>
            {creando ? 'Creando…' : 'Crear género'}
          </button>
        </form>
      </section>

      <section className="adm-panel" aria-labelledby="lista-generos-titulo">
        <div className="adm-toolbar">
          <h2 id="lista-generos-titulo">Todos los géneros</h2>
          {!loading && !error && <span className="adm-count">{generos.length} en total</span>}
        </div>

        <div className="adm-field">
          <label className="adm-label" htmlFor="buscar-genero">
            Buscar
          </label>
          <input
            id="buscar-genero"
            type="search"
            className="adm-input"
            value={filtro}
            placeholder="Filtrar por nombre"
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
          skeleton={<SkeletonList rows={5} avatar={false} label="Cargando géneros…" />}
          empty={
            generos.length === 0 ? (
              <EmptyState
                title="Aún no hay géneros"
                message="Crea el primero con el formulario de arriba."
              />
            ) : (
              <EmptyState icon="🔍" title="Sin resultados" message={`Ningún género coincide con "${filtro}".`} />
            )
          }
        >
          <ul className="adm-list">
            {visibles.map((genero) =>
              editId === genero.idGenero ? (
                <li key={genero.idGenero} className="adm-row adm-row--editing">
                  <span className="adm-row__id">#{genero.idGenero}</span>
                  <form
                    id={`editar-${genero.idGenero}`}
                    className="adm-field"
                    onSubmit={(e) => onGuardar(e, genero)}
                    noValidate
                  >
                    <label className="ui-sr-only" htmlFor={`editar-input-${genero.idGenero}`}>
                      Nuevo nombre para {genero.nombre}
                    </label>
                    <input
                      id={`editar-input-${genero.idGenero}`}
                      className="adm-input"
                      value={editNombre}
                      maxLength={MAX_LENGTH}
                      autoFocus
                      aria-invalid={editError ? 'true' : undefined}
                      aria-describedby={editError ? `editar-error-${genero.idGenero}` : undefined}
                      onChange={(e) => {
                        setEditNombre(e.target.value)
                        if (editError) setEditError('')
                      }}
                      onKeyDown={(e) => e.key === 'Escape' && cancelarEdicion()}
                      disabled={guardando}
                    />
                    {editError && (
                      <p id={`editar-error-${genero.idGenero}`} className="adm-field-error">
                        {editError}
                      </p>
                    )}
                  </form>
                  <div className="adm-row__actions">
                    <button type="button" className="ui-btn" onClick={cancelarEdicion} disabled={guardando}>
                      Cancelar
                    </button>
                    {/* Guardar queda donde estaba "Editar" y desactivado hasta que cambie el nombre,
                        así un doble clic en "Editar" no guarda ni cierra la edición por accidente. */}
                    <button
                      type="submit"
                      form={`editar-${genero.idGenero}`}
                      className="ui-btn ui-btn--primary"
                      disabled={guardando || !editNombre.trim() || editNombre.trim() === genero.nombre}
                    >
                      {guardando ? 'Guardando…' : 'Guardar'}
                    </button>
                  </div>
                </li>
              ) : (
                <li key={genero.idGenero} className="adm-row">
                  <span className="adm-row__id">#{genero.idGenero}</span>
                  <span className="adm-row__name">{genero.nombre}</span>
                  <div className="adm-row__actions">
                    <button
                      type="button"
                      className="ui-btn"
                      onClick={() => empezarEdicion(genero)}
                      disabled={editId !== null}
                      aria-label={`Editar ${genero.nombre}`}
                    >
                      Editar
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
          <Pagination page={pageInfo} onPageChange={setPagina} />
        </AsyncContent>
      </section>
    </main>
  )
}
