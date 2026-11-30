import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/authContext.js'
import { ROUTES } from '../../rutas.js'
import { useToast } from '../../components/ui'
import { mensajeErrorAuth } from '../../services/auth.js'
import './login.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const DESTINO_POR_ROL = {
  OYENTE: ROUTES.home,
  ARTISTA: ROUTES.misCanciones,
  ADMIN: ROUTES.cuentas,
  ANALISTA: ROUTES.reportes,
}

function validar({ email, password }) {
  const errores = {}
  if (!email.trim()) errores.email = 'Escribe tu correo.'
  else if (!EMAIL_RE.test(email.trim())) errores.email = 'El correo no es válido.'
  if (!password) errores.password = 'Escribe tu contraseña.'
  return errores
}

export default function LoginPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const { autenticado, sesion, iniciaSesion, cierraSesion } = useAuth()

  const [credenciales, setCredenciales] = useState({ email: '', password: '' })
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  if (autenticado) {
    function alCerrar() {
      cierraSesion()
      toast.success('Sesión cerrada')
    }

    return (
      <main className="lgn-page">
        <section className="lgn-card">
          <h1>Iniciar sesión</h1>
          <p className="lgn-subtitulo">
            Ya hay una sesión activa con el rol <strong>{sesion?.rol ?? 'desconocido'}</strong>.
          </p>
          <div className="lgn-acciones">
            <button
              type="button"
              className="ui-btn ui-btn--primary"
              onClick={() => navigate(ROUTES.home)}
            >
              Ir al inicio
            </button>
            <button type="button" className="ui-btn" onClick={alCerrar}>
              Cerrar sesión
            </button>
          </div>
        </section>
      </main>
    )
  }

  function actualizar(campo, valor) {
    setCredenciales((c) => ({ ...c, [campo]: valor }))
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }))
  }

  async function onSubmit(event) {
    event.preventDefault()
    const nuevosErrores = validar(credenciales)
    setErrores(nuevosErrores)
    setErrorGeneral('')

    if (nuevosErrores.email) {
      emailRef.current?.focus()
      return
    }
    if (nuevosErrores.password) {
      passwordRef.current?.focus()
      return
    }

    setEnviando(true)
    try {
      const nueva = await iniciaSesion({ email: credenciales.email, password: credenciales.password })
      navigate(DESTINO_POR_ROL[nueva?.rol] ?? ROUTES.home, { replace: true })
    } catch (error) {
      setErrorGeneral(mensajeErrorAuth(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="lgn-page">
      <section className="lgn-card">
        <h1>Iniciar sesión</h1>
        <p className="lgn-subtitulo">
          Entra con tu cuenta de UDfy. La sesión dura 2 horas y no hay recuperación automática.
        </p>

        <form onSubmit={onSubmit} noValidate>
          <div className="lgn-field">
            <label className="lgn-label" htmlFor="lgn-email">
              Correo
            </label>
            <input
              id="lgn-email"
              ref={emailRef}
              type="email"
              className="lgn-input"
              value={credenciales.email}
              autoComplete="username"
              placeholder="nombre@ud.edu.co"
              aria-invalid={errores.email ? 'true' : undefined}
              aria-describedby={errores.email ? 'lgn-email-error' : undefined}
              onChange={(e) => actualizar('email', e.target.value)}
              disabled={enviando}
            />
            {errores.email && (
              <p id="lgn-email-error" className="lgn-error-campo">
                {errores.email}
              </p>
            )}
          </div>

          <div className="lgn-field">
            <label className="lgn-label" htmlFor="lgn-password">
              Contraseña
            </label>
            <div className="lgn-input-group">
              <input
                id="lgn-password"
                ref={passwordRef}
                type={verPassword ? 'text' : 'password'}
                className="lgn-input"
                value={credenciales.password}
                autoComplete="current-password"
                placeholder="Tu contraseña"
                aria-invalid={errores.password ? 'true' : undefined}
                aria-describedby={errores.password ? 'lgn-password-error' : undefined}
                onChange={(e) => actualizar('password', e.target.value)}
                disabled={enviando}
              />
              <button
                type="button"
                className="ui-btn lgn-ver"
                onClick={() => setVerPassword((v) => !v)}
                aria-pressed={verPassword}
                aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {verPassword ? 'Ocultar' : 'Ver'}
              </button>
            </div>
            {errores.password && (
              <p id="lgn-password-error" className="lgn-error-campo">
                {errores.password}
              </p>
            )}
          </div>

          {errorGeneral && (
            <p className="lgn-error" role="alert">
              {errorGeneral}
            </p>
          )}

          <button type="submit" className="ui-btn ui-btn--primary lgn-enviar" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Iniciar sesión'}
          </button>
        </form>
        <p className="lgn-registro">
          ¿No tienes cuenta? <Link to={ROUTES.registroOyente}>Regístrate como oyente</Link> o{' '}
          <Link to={ROUTES.registroArtista}>como artista</Link>
        </p>
      </section>
    </main>
  )
}
