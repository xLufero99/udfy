import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/authContext.js'
import { Button, Input, Select, useToast } from '../../components/ui'
import { ROUTES } from '../../rutas.js'
import { mensajeErrorRegistro, registrarArtista } from '../../services/registro.js'
import { VALIDADORES } from './validacionRegistro.js'
import SelectPais from './SelectPais.jsx'
import { useGenerosRegistro } from './useGenerosRegistro.js'
import './registro.css'
import './registroArtista.css'

const FORMULARIO_VACIO = { nombre: '', email: '', password: '', pais: '', edad: '', idGenero: '' }

// Campos de texto; el de género se dibuja aparte porque depende de la carga de la lista.
const CAMPOS = [
  { name: 'nombre', label: 'Nombre artístico', autoComplete: 'off' },
  {
    name: 'email',
    label: 'Correo',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'nombre@ud.edu.co',
  },
  {
    name: 'password',
    label: 'Contraseña',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'Mínimo 8 caracteres.',
  },
  { name: 'pais', label: 'País', autoComplete: 'country-name' },
  { name: 'edad', label: 'Edad', inputMode: 'numeric' },
]

const NOMBRES_VALIDABLES = [...CAMPOS.map(({ name }) => name), 'idGenero']

/**
 * Campo de género con sus cuatro estados:
 * cargando, lista disponible, lista vacía y error (con campo manual de respaldo).
 */
function CampoGenero({ estadoGeneros, valor, error, onChange, onBlur, deshabilitado }) {
  const { cargando, generos, error: errorCarga, reintentar } = estadoGeneros
  const comunes = { name: 'idGenero', value: valor, onChange, onBlur }

  if (cargando) {
    return (
      <Select label="Género principal" {...comunes} value="" disabled aria-busy="true">
        <option value="">Cargando géneros…</option>
      </Select>
    )
  }

  if (errorCarga) {
    const sinSesion = errorCarga.status === 401 || errorCarga.status === 403
    return (
      <>
        <div className="reg-aviso" role="status">
          <p>
            {sinSesion
              ? 'El servidor aún no permite ver la lista de géneros sin iniciar sesión. Escribe el número (ID) de tu género; si no lo conoces, pídelo a un administrador.'
              : 'No se pudo cargar la lista de géneros.'}
          </p>
          <Button onClick={reintentar}>Reintentar</Button>
        </div>
        <Input
          label="ID del género"
          inputMode="numeric"
          {...comunes}
          error={error}
          disabled={deshabilitado}
          required
        />
      </>
    )
  }

  if (generos.length === 0) {
    return (
      <p className="reg-aviso" role="status">
        Todavía no hay géneros creados. Un administrador debe crearlos antes de que puedas
        registrarte como artista.
      </p>
    )
  }

  return (
    <Select
      label="Género principal"
      {...comunes}
      error={error}
      disabled={deshabilitado}
      required
    >
      <option value="">Elige un género</option>
      {generos.map((genero) => (
        <option key={genero.idGenero} value={genero.idGenero}>
          {genero.nombre}
        </option>
      ))}
    </Select>
  )
}

export default function RegistroArtistaPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const { autenticado, rol, iniciaSesion } = useAuth()
  const estadoGeneros = useGenerosRegistro()

  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)
  const refFormulario = useRef(null)

  if (autenticado) {
    return <Navigate to={rol === 'ARTISTA' ? ROUTES.misCanciones : ROUTES.home} replace />
  }

  const sinGeneros =
    !estadoGeneros.cargando && !estadoGeneros.error && estadoGeneros.generos.length === 0
  const bloqueado = estadoGeneros.cargando || sinGeneros

  function validarCampo(campo, valor) {
    setErrores((actual) => ({ ...actual, [campo]: VALIDADORES[campo](valor) }))
  }

  function alCambiar(event) {
    const { name, value } = event.target
    setDatos((actual) => ({ ...actual, [name]: value }))
    setErrorGeneral('')
    if (errores[name]) validarCampo(name, value)
  }

  // Al salir de un campo con contenido se valida. Los vacíos se avisan al enviar.
  function alSalir(event) {
    const { name, value } = event.target
    if (value) validarCampo(name, value)
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (bloqueado) return

    const nuevos = Object.fromEntries(
      NOMBRES_VALIDABLES.map((name) => [name, VALIDADORES[name](datos[name])]),
    )
    setErrores(nuevos)
    setErrorGeneral('')

    const primero = NOMBRES_VALIDABLES.find((name) => nuevos[name])
    if (primero) {
      refFormulario.current.elements.namedItem(primero)?.focus()
      return
    }

    setEnviando(true)
    try {
      await registrarArtista(datos)
    } catch (error) {
      setErrorGeneral(mensajeErrorRegistro(error))
      setEnviando(false)
      return
    }

    // El registro no devuelve token: se inicia sesión con los mismos datos.
    try {
      await iniciaSesion({ email: datos.email, password: datos.password })
      navigate(ROUTES.misCanciones, { replace: true })
    } catch {
      toast.info('Tu cuenta se creó. Inicia sesión para continuar.')
      navigate(ROUTES.login, { replace: true })
    }
  }

  return (
    <div className="reg-page">
      <section className="reg-card">
        <h1>Crear cuenta de artista</h1>
        <p className="reg-subtitulo">Todos los campos son obligatorios.</p>

        <form ref={refFormulario} onSubmit={onSubmit} noValidate aria-busy={enviando}>
            {CAMPOS.map(({ name, type = 'text', ...resto }) => {
            const comunes = {
              ...resto,
              name,
              value: datos[name],
              error: errores[name],
              onChange: alCambiar,
              onBlur: alSalir,
              disabled: enviando,
              required: true,
            }
            if (name === 'pais') return <SelectPais key={name} {...comunes} />
            return (
              <Input
                key={name}
                {...comunes}
                type={name === 'password' && verPassword ? 'text' : type}
              />
            )
          })}

          <CampoGenero
            estadoGeneros={estadoGeneros}
            valor={datos.idGenero}
            error={errores.idGenero}
            onChange={alCambiar}
            onBlur={alSalir}
            deshabilitado={enviando}
          />

          <label className="reg-ver">
            <input
              type="checkbox"
              checked={verPassword}
              onChange={(e) => setVerPassword(e.target.checked)}
            />
            <span>Mostrar contraseña</span>
          </label>

          {errorGeneral && (
            <p className="reg-error" role="alert">
              {errorGeneral}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="reg-enviar"
            loading={enviando}
            loadingLabel="Creando cuenta…"
            disabled={bloqueado}
          >
            Crear cuenta
          </Button>
        </form>

        <p className="reg-pie">
          ¿Ya tienes cuenta? <Link to={ROUTES.login}>Inicia sesión</Link>
        </p>
        <p className="reg-pie">
          ¿Eres artista? <Link to={ROUTES.registroArtista}>Crea una cuenta de artista</Link>
        </p>
        <p className="reg-pie">
          ¿Solo quieres escuchar? <Link to={ROUTES.registroOyente}>Crea una cuenta de oyente</Link>
        </p>
      </section>
    </div>
  )
}