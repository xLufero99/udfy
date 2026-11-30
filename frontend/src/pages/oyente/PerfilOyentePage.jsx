import { useRef, useState } from 'react'
import { AsyncContent, Button, EmptyState, Input, SkeletonText, useToast } from '../../components/ui'
import { actualizarMiUsuario, mensajeErrorPerfil } from '../../services/usuarios.js'
import SelectPais from '../registro/SelectPais.jsx'
import { VALIDADORES } from '../registro/validacionRegistro.js'
import { usePerfilOyente } from './usePerfilOyente.js'
import './perfilOyente.css'

const CAMPOS = ['nombre', 'pais', 'edad']

function aFormulario(perfil) {
  return {
    nombre: perfil?.nombre ?? '',
    pais: perfil?.pais ?? '',
    edad: perfil?.edad == null ? '' : String(perfil.edad),
  }
}

/** "2026-11-28T12:00:00Z" → "28 de noviembre de 2026" */
function formatearMiembroDesde(fechaIso) {
  const fecha = new Date(fechaIso)
  if (!fechaIso || Number.isNaN(fecha.getTime())) return 'Sin fecha'
  return fecha.toLocaleDateString('es-CO', { dateStyle: 'long' })
}

function Resumen({ perfil }) {
  const inicial = (perfil.nombre ?? '').trim().charAt(0).toUpperCase() || '?'
  return (
    <aside className="per-resumen" aria-label="Resumen de tu cuenta">
      <span className="per-avatar" aria-hidden="true">
        {inicial}
      </span>
      <p className="per-nombre">{perfil.nombre}</p>
      <dl className="per-datos">
        <div>
          <dt>País</dt>
          <dd>{perfil.pais || 'Sin país'}</dd>
        </div>
        <div>
          <dt>Edad</dt>
          <dd>{perfil.edad == null ? 'Sin edad' : `${perfil.edad} años`}</dd>
        </div>
        <div>
          <dt>Miembro desde</dt>
          <dd>{formatearMiembroDesde(perfil.fechaRegistro)}</dd>
        </div>
      </dl>
    </aside>
  )
}

function FormularioPerfil({ perfil, onGuardado }) {
  const toast = useToast()
  const original = aFormulario(perfil)
  const [datos, setDatos] = useState(original)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)
  const refFormulario = useRef(null)

  const hayCambios = CAMPOS.some((campo) => datos[campo].trim() !== original[campo])

  function validarCampo(campo, valor) {
    setErrores((actual) => ({ ...actual, [campo]: VALIDADORES[campo](valor) }))
  }

  function alCambiar(event) {
    const { name, value } = event.target
    setDatos((actual) => ({ ...actual, [name]: value }))
    setErrorGeneral('')
    if (errores[name]) validarCampo(name, value)
  }

  // Al salir de un campo con contenido se valida. Los vacíos se avisan al guardar.
  function alSalir(event) {
    const { name, value } = event.target
    if (value) validarCampo(name, value)
  }

  function deshacer() {
    setDatos(original)
    setErrores({})
    setErrorGeneral('')
  }

  async function guardar(event) {
    event.preventDefault()
    const nuevos = Object.fromEntries(CAMPOS.map((campo) => [campo, VALIDADORES[campo](datos[campo])]))
    setErrores(nuevos)
    setErrorGeneral('')

    const primero = CAMPOS.find((campo) => nuevos[campo])
    if (primero) {
      refFormulario.current.elements.namedItem(primero)?.focus()
      return
    }

    setGuardando(true)
    try {
      const actualizado = await actualizarMiUsuario(datos)
      const nuevoPerfil = { ...perfil, ...actualizado }
      setDatos(aFormulario(nuevoPerfil))
      onGuardado(nuevoPerfil)
      toast.success('Perfil actualizado')
    } catch (error) {
      setErrorGeneral(mensajeErrorPerfil(error))
    } finally {
      setGuardando(false)
    }
  }

  const comunes = { onChange: alCambiar, onBlur: alSalir, disabled: guardando, required: true }

  return (
    <form ref={refFormulario} className="per-form" onSubmit={guardar} noValidate aria-busy={guardando}>
      <h2>Tus datos</h2>
      <Input
        {...comunes}
        label="Nombre"
        name="nombre"
        autoComplete="name"
        value={datos.nombre}
        error={errores.nombre}
      />
      <SelectPais {...comunes} label="País" name="pais" value={datos.pais} error={errores.pais} />
      <Input
        {...comunes}
        label="Edad"
        name="edad"
        inputMode="numeric"
        value={datos.edad}
        error={errores.edad}
      />

      {errorGeneral && (
        <p className="per-error" role="alert">
          {errorGeneral}
        </p>
      )}

      <div className="per-acciones">
        <Button onClick={deshacer} disabled={guardando || !hayCambios}>
          Deshacer cambios
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={guardando}
          loadingLabel="Guardando…"
          disabled={!hayCambios}
        >
          Guardar cambios
        </Button>
      </div>
    </form>
  )
}

/**
 * Perfil del oyente: ver y editar sus datos.
 * GET /api/usuarios/me para cargar y PUT /api/usuarios/me para guardar. Ruta: /mi-perfil (OYENTE).
 */
export default function PerfilOyentePage() {
  const { cargando, perfil, error, reintentar, actualizarPerfil } = usePerfilOyente()

  return (
    <section className="per-page">
      <header className="per-header">
        <h1>Mi perfil</h1>
        <p>Consulta y actualiza tus datos.</p>
      </header>

      <AsyncContent
        loading={cargando}
        error={error}
        isEmpty={!perfil}
        onRetry={reintentar}
        skeleton={<SkeletonText lines={6} label="Cargando tu perfil…" />}
        empty={
          <EmptyState
            icon="👤"
            title="No encontramos tu perfil"
            message="Intenta de nuevo en unos segundos."
            action={<Button onClick={reintentar}>Reintentar</Button>}
          />
        }
      >
        <div className="per-layout">
          <Resumen perfil={perfil} />
          <FormularioPerfil perfil={perfil} onGuardado={actualizarPerfil} />
        </div>
      </AsyncContent>
    </section>
  )
}