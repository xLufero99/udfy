import { useEffect, useState } from 'react'
import { AsyncContent, ErrorState, SkeletonText, useToast } from '../../components/ui'
import { actualizarMiPerfil, obtenerArtista } from '../../services/artistas.js'
import { listarGeneros } from '../../services/generos.js'
import { leerClaims } from '../../services/http.js'
// Estilos de formularios y paneles compartidos (adm-*)
import '../admin/admin.css'

function aFormulario(artista) {
  return {
    nombre: artista?.nombre ?? '',
    pais: artista?.pais ?? '',
    edad: artista?.edad != null ? String(artista.edad) : '',
    idGenero: artista?.idGenero != null ? String(artista.idGenero) : '',
  }
}

function validar(form) {
  const errores = {}
  if (!form.nombre.trim()) errores.nombre = 'Escribe tu nombre artístico.'
  if (!form.pais.trim()) errores.pais = 'Escribe tu país.'
  const edad = Number(form.edad)
  if (form.edad === '') errores.edad = 'Escribe tu edad.'
  else if (!Number.isInteger(edad) || edad < 1 || edad > 119) errores.edad = 'La edad debe estar entre 1 y 119.'
  if (!form.idGenero) errores.idGenero = 'Elige un género.'
  return errores
}

function mensajeError(error) {
  switch (error?.message) {
    case 'Validation failed':
      return 'Revisa los datos del formulario.'
    case 'Check constraint violation':
      return 'La edad debe estar entre 1 y 119.'
    case 'No se puede completar la operación porque hay registros relacionados':
      return 'El género elegido no existe.'
    default:
      return error
  }
}

/**
 * A2 · Panel del artista: ver y editar su perfil.
 * Ruta sugerida (N3): /mi-perfil-artista, solo rol ARTISTA.
 */
export default function ArtistaPerfilPage() {
  const toast = useToast()
  const idArtista = leerClaims()?.id_artista ?? null

  const [artista, setArtista] = useState(null)
  const [generos, setGeneros] = useState([])
  const [form, setForm] = useState(aFormulario(null))
  const [errores, setErrores] = useState({})
  const [loading, setLoading] = useState(idArtista != null)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (idArtista == null) return undefined
    let activo = true
    Promise.all([obtenerArtista(idArtista), listarGeneros()])
      .then(([datosArtista, datosGeneros]) => {
        if (!activo) return
        setArtista(datosArtista)
        setForm(aFormulario(datosArtista))
        setGeneros(Array.isArray(datosGeneros) ? datosGeneros : [])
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
  }, [idArtista, recargas])

  if (idArtista == null) {
    return (
      <main className="adm-page">
        <ErrorState title="Sin perfil de artista" error="Inicia sesión con una cuenta de artista para editar tu perfil." />
      </main>
    )
  }

  const original = aFormulario(artista)
  const hayCambios = Object.keys(form).some((k) => form[k].trim() !== original[k])

  function actualizar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }))
  }

  async function onGuardar(event) {
    event.preventDefault()
    const nuevosErrores = validar(form)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length) return

    setGuardando(true)
    try {
      const actualizado = await actualizarMiPerfil({
        nombre: form.nombre.trim(),
        pais: form.pais.trim(),
        edad: Number(form.edad),
        idGenero: Number(form.idGenero),
      })
      setArtista(actualizado)
      setForm(aFormulario(actualizado))
      toast.success('Perfil actualizado')
    } catch (err) {
      toast.error(mensajeError(err))
    } finally {
      setGuardando(false)
    }
  }

  const campo = (id, etiqueta, input) => (
    <div className="adm-field">
      <label className="adm-label" htmlFor={`perfil-${id}`}>
        {etiqueta}
      </label>
      {input}
      {errores[id] && (
        <p id={`perfil-${id}-error`} className="adm-field-error">
          {errores[id]}
        </p>
      )}
    </div>
  )

  const props = (id) => ({
    id: `perfil-${id}`,
    className: 'adm-input',
    value: form[id],
    disabled: guardando,
    'aria-invalid': errores[id] ? 'true' : undefined,
    'aria-describedby': errores[id] ? `perfil-${id}-error` : undefined,
    onChange: (e) => actualizar(id, e.target.value),
  })

  return (
    <main className="adm-page">
      <header className="adm-header">
        <h1>Mi perfil de artista</h1>
        <p>Así te ven los oyentes en el catálogo.</p>
      </header>

      <AsyncContent
        loading={loading}
        error={error}
        onRetry={() => {
          setLoading(true)
          setError(null)
          setRecargas((n) => n + 1)
        }}
        skeleton={
          <div className="adm-panel">
            <SkeletonText lines={6} label="Cargando tu perfil…" />
          </div>
        }
      >
        <form className="adm-panel adm-form-grid" onSubmit={onGuardar} noValidate>
          {campo('nombre', 'Nombre artístico', <input {...props('nombre')} autoComplete="off" />)}
          {campo('pais', 'País', <input {...props('pais')} autoComplete="country-name" />)}
          {campo(
            'edad',
            'Edad',
            <input {...props('edad')} type="number" inputMode="numeric" min={1} max={119} step={1} />,
          )}
          {campo(
            'idGenero',
            'Género principal',
            <select {...props('idGenero')}>
              <option value="">Elige un género</option>
              {generos.map((g) => (
                <option key={g.idGenero} value={String(g.idGenero)}>
                  {g.nombre}
                </option>
              ))}
            </select>,
          )}

          <div className="adm-form-actions">
            <button
              type="button"
              className="ui-btn"
              onClick={() => {
                setForm(original)
                setErrores({})
              }}
              disabled={guardando || !hayCambios}
            >
              Deshacer cambios
            </button>
            <button type="submit" className="ui-btn ui-btn--primary" disabled={guardando || !hayCambios}>
              {guardando ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </AsyncContent>
    </main>
  )
}
