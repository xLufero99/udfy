import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/authContext.js'
import { Button, Input, useToast } from '../../components/ui'
import { ROUTES } from '../../rutas.js'
import { mensajeErrorRegistro, registrarOyente } from '../../services/registro.js'
import { VALIDADORES } from './validacionRegistro.js'
import SelectPais from './SelectPais.jsx'
import './registro.css'

const FORMULARIO_VACIO = { nombre: '', email: '', password: '', pais: '', edad: '' }

const CAMPOS = [
  { name: 'nombre', label: 'Nombre', autoComplete: 'name' },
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

export default function RegistroOyentePage() {
  const toast = useToast()
  const navigate = useNavigate()
  const { autenticado, iniciaSesion } = useAuth()

  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)
  const refFormulario = useRef(null)

  if (autenticado) return <Navigate to={ROUTES.home} replace />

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
    const nuevos = Object.fromEntries(
      CAMPOS.map(({ name }) => [name, VALIDADORES[name](datos[name])]),
    )
    setErrores(nuevos)
    setErrorGeneral('')

    const primero = CAMPOS.find(({ name }) => nuevos[name])
    if (primero) {
      refFormulario.current.elements.namedItem(primero.name).focus()
      return
    }

    setEnviando(true)
    try {
      await registrarOyente(datos)
    } catch (error) {
      setErrorGeneral(mensajeErrorRegistro(error))
      setEnviando(false)
      return
    }

    // El registro no devuelve token: se inicia sesión con los mismos datos.
    try {
      await iniciaSesion({ email: datos.email, password: datos.password })
      navigate(ROUTES.home, { replace: true })
    } catch {
      toast.info('Tu cuenta se creó. Inicia sesión para continuar.')
      navigate(ROUTES.login, { replace: true })
    }
  }

  return (
    <div className="reg-page">
      <section className="reg-card">
        <h1>Crear cuenta de oyente</h1>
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
          >
            Crear cuenta
          </Button>
        </form>

        <p className="reg-pie">
          ¿Ya tienes cuenta? <Link to={ROUTES.login}>Inicia sesión</Link>
        </p>
      </section>
    </div>
  )
}