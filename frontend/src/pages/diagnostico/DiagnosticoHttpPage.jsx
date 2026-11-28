import { useCallback, useEffect, useState } from 'react'
import { API_BASE_URL, ApiClientError, apiFetch, authFetch } from '../../api.js'
import { backendMessage, onApiError, onSessionExpired } from '../../auth/interceptor.js'
import { clearToken, getSession, minutosParaExpirar, setToken } from '../../auth/token.js'
import { AsyncContent, EmptyState, SkeletonText, useToast } from '../../components/ui'
import './diagnostico.css'

const PRUEBAS = [
  {
    id: 'salud',
    titulo: 'GET /health',
    descripcion: 'Endpoint público. Responde 200 con { status: "UP" }.',
    metodo: 'GET',
    ruta: '/health',
    run: (opciones) => apiFetch('/health', opciones),
  },
  {
    id: 'generos',
    titulo: 'GET /generos con token',
    descripcion: 'Petición autenticada: el cliente adjunta Authorization: Bearer <token>.',
    metodo: 'GET',
    ruta: '/generos',
    run: (opciones) => authFetch('/generos', opciones),
  },
  {
    id: '401-sin-interceptor',
    titulo: 'GET /generos sin token (401 sin redirigir)',
    descripcion: 'Comprueba el 401 del backend dejando el interceptor apagado.',
    metodo: 'GET',
    ruta: '/generos',
    run: (opciones) => apiFetch('/generos', { ...opciones, skipInterceptor: true }),
  },
  {
    id: '401-real',
    titulo: 'GET /generos con token inválido (401 → login)',
    descripcion: 'El interceptor borra el token y lleva al login.',
    metodo: 'GET',
    ruta: '/generos',
    run: (opciones) =>
      authFetch('/generos', { ...opciones, headers: { Authorization: 'Bearer token-invalido' } }),
  },
  {
    id: '400',
    titulo: 'GET /artistas/999999 (400)',
    descripcion: 'El backend responde 400 y la pantalla muestra su message.',
    metodo: 'GET',
    ruta: '/artistas/999999',
    run: (opciones) => authFetch('/artistas/999999', opciones),
  },
  {
    id: '403',
    titulo: 'GET /reportes/reproducciones-por-cancion (403)',
    descripcion: 'Solo ANALISTA y ADMIN. Con un token de OYENTE responde 403 y se muestra su message.',
    metodo: 'GET',
    ruta: '/reportes/reproducciones-por-cancion',
    run: (opciones) => authFetch('/reportes/reproducciones-por-cancion', opciones),
  },
  {
    id: '409',
    titulo: 'POST /generos duplicado (409)',
    descripcion: 'Reenvía el nombre del primer género. Necesita un token de ADMIN.',
    metodo: 'POST',
    ruta: '/generos',
    run: async (opciones) => {
      const generos = await authFetch('/generos')
      const nombre = generos?.[0]?.nombre
      if (!nombre) throw new ApiClientError(400, { message: 'No hay géneros para duplicar' })
      return authFetch('/generos', {
        ...opciones,
        method: 'POST',
        body: JSON.stringify({ nombre }),
      })
    },
  },
]

function estadoTexto(status) {
  if (!status) return 'Sin respuesta'
  if (status === 0) return 'Error de red'
  return `${status}`
}

function claseEstado(status) {
  if (!status || status === 0) return 'dg-badge--red'
  if (status >= 200 && status < 300) return 'dg-badge--green'
  if (status === 401) return 'dg-badge--amber'
  return 'dg-badge--red'
}

export default function DiagnosticoHttpPage() {
  const toast = useToast()

  const [sesion, setSesion] = useState(() => getSession())
  const [ejecutando, setEjecutando] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [intercepcion, setIntercepcion] = useState(null)
  const [credenciales, setCredenciales] = useState({ email: '', password: '' })
  const [autenticando, setAutenticando] = useState(false)
  const [errorLogin, setErrorLogin] = useState('')
  const [tokenPegado, setTokenPegado] = useState('')
  const [verPassword, setVerPassword] = useState(false)

  const actualizarSesion = useCallback(() => setSesion(getSession()), [])

  useEffect(() => {
    const offError = onApiError(({ status, message }) => {
      setIntercepcion({
        tipo: 'error',
        titulo: `Interceptor: ${status}`,
        detalle: `Se mostró en pantalla el message del backend: "${message}".`,
      })
    })
    const offExpired = onSessionExpired(() => {
      setIntercepcion({
        tipo: 'sesion',
        titulo: 'Interceptor: 401',
        detalle: 'Se borró el token guardado y se navegó a /login.',
      })
    })
    return () => {
      offError()
      offExpired()
    }
  }, [])

  async function ejecutar(prueba) {
    setEjecutando(prueba.id)
    setResultado(null)
    setIntercepcion(null)
    const inicio = performance.now()
    let status = null

    try {
      const data = await prueba.run({ onResponse: (response) => { status = response.status } })
      setResultado({
        titulo: prueba.titulo,
        metodo: prueba.metodo,
        ruta: prueba.ruta,
        status,
        mensaje: 'Respuesta correcta',
        cuerpo: data,
        duracion: Math.round(performance.now() - inicio),
      })
    } catch (error) {
      setResultado({
        titulo: prueba.titulo,
        metodo: prueba.metodo,
        ruta: prueba.ruta,
        status: error?.status ?? 0,
        mensaje: backendMessage(error),
        cuerpo: error?.body ?? null,
        duracion: Math.round(performance.now() - inicio),
      })
    } finally {
      setEjecutando(null)
      actualizarSesion()
    }
  }

  async function iniciarSesion(event) {
    event.preventDefault()
    setAutenticando(true)
    setErrorLogin('')

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: credenciales.email.trim().toLowerCase(),
          password: credenciales.password,
        }),
        skipInterceptor: true,
      })
      setToken(data.token)
      setCredenciales((c) => ({ ...c, password: '' }))
      actualizarSesion()
      toast.success('Sesión iniciada: token guardado')
    } catch (error) {
      setErrorLogin(backendMessage(error))
    } finally {
      setAutenticando(false)
    }
  }

  function guardarTokenPegado() {
    const token = tokenPegado.trim()
    if (!token) return
    setToken(token)
    setTokenPegado('')
    actualizarSesion()
    toast.success('Token guardado')
  }

  function borrarToken() {
    clearToken()
    actualizarSesion()
    toast.info('Token borrado')
  }

  const minutos = minutosParaExpirar(sesion?.exp)

  return (
    <main className="dg-page">
      <header className="dg-header">
        <h1>Cliente HTTP</h1>
        <p>
          Comprueba el cliente del frontend contra la API real: el token viaja en{' '}
          <code>Authorization: Bearer</code>, el 401 cierra sesión y lleva al login, y los 400, 403 y
          409 muestran en pantalla el <code>message</code> del backend.
        </p>
      </header>

      <section className="dg-panel" aria-labelledby="dg-config-titulo">
        <h2 id="dg-config-titulo">Configuración y sesión</h2>

        <dl className="dg-datos">
          <div>
            <dt>API base</dt>
            <dd className="dg-mono">{API_BASE_URL}</dd>
          </div>
          <div>
            <dt>VITE_API_URL</dt>
            <dd className="dg-mono">{import.meta.env.VITE_API_URL || 'sin definir (valor por defecto)'}</dd>
          </div>
          <div>
            <dt>Token guardado</dt>
            <dd>
              {sesion
                ? `Sí · rol ${sesion.rol ?? 'desconocido'}${minutos !== null ? ` · expira en ${minutos} min` : ''}`
                : 'No'}
            </dd>
          </div>
        </dl>

        <form className="dg-form" onSubmit={iniciarSesion} noValidate>
          <div className="dg-field">
            <label className="dg-label" htmlFor="dg-email">
              Correo
            </label>
            <input
              id="dg-email"
              type="email"
              className="dg-input"
              value={credenciales.email}
              autoComplete="username"
              placeholder="correo@ud.edu.co"
              onChange={(e) => setCredenciales((c) => ({ ...c, email: e.target.value }))}
              disabled={autenticando}
            />
          </div>

          <div className="dg-field">
            <label className="dg-label" htmlFor="dg-password">
              Contraseña
            </label>
            <div className="dg-input-group">
              <input
                id="dg-password"
                type={verPassword ? 'text' : 'password'}
                className="dg-input"
                value={credenciales.password}
                autoComplete="current-password"
                placeholder="Contraseña"
                onChange={(e) => setCredenciales((c) => ({ ...c, password: e.target.value }))}
                disabled={autenticando}
              />
              <button
                type="button"
                className="ui-btn"
                onClick={() => setVerPassword((v) => !v)}
                aria-pressed={verPassword}
              >
                {verPassword ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </div>

          <button type="submit" className="ui-btn ui-btn--primary" disabled={autenticando}>
            {autenticando ? 'Entrando…' : 'Iniciar sesión de prueba'}
          </button>
        </form>

        {errorLogin && (
          <p className="dg-error" role="alert">
            {errorLogin}
          </p>
        )}

        <div className="dg-form dg-form--token">
          <div className="dg-field">
            <label className="dg-label" htmlFor="dg-token">
              Pegar un token (JWT)
            </label>
            <input
              id="dg-token"
              type="text"
              className="dg-input"
              value={tokenPegado}
              placeholder="eyJ..."
              onChange={(e) => setTokenPegado(e.target.value)}
            />
          </div>
          <div className="dg-form__acciones">
            <button
              type="button"
              className="ui-btn ui-btn--primary"
              onClick={guardarTokenPegado}
              disabled={!tokenPegado.trim()}
            >
              Guardar token
            </button>
            <button type="button" className="ui-btn" onClick={borrarToken}>
              Borrar token
            </button>
          </div>
        </div>
      </section>

      <section className="dg-panel" aria-labelledby="dg-pruebas-titulo">
        <h2 id="dg-pruebas-titulo">Pruebas del interceptor</h2>
        <ul className="dg-pruebas">
          {PRUEBAS.map((prueba) => (
            <li key={prueba.id} className="dg-prueba">
              <button
                type="button"
                className="ui-btn dg-btn-prueba"
                onClick={() => ejecutar(prueba)}
                disabled={ejecutando !== null}
              >
                <span className="dg-prueba__titulo">{prueba.titulo}</span>
                <span className="dg-prueba__descripcion">{prueba.descripcion}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="dg-panel" aria-labelledby="dg-resultado-titulo">
        <h2 id="dg-resultado-titulo">Última respuesta</h2>

        <AsyncContent
          loading={ejecutando !== null}
          error={null}
          isEmpty={resultado === null}
          skeleton={<SkeletonText lines={4} label="Ejecutando la prueba…" />}
          empty={
            <EmptyState
              title="Todavía no hay respuesta"
              message="Ejecuta una de las pruebas para ver el status, el message del backend y cómo lo maneja el interceptor."
            />
          }
        >
          {resultado && (
            <div className="dg-resultado" aria-live="polite">
              <div className="dg-resultado__cabecera">
                <span className="dg-mono dg-resultado__ruta">
                  {resultado.metodo} {resultado.ruta}
                </span>
                <span className={`dg-badge ${claseEstado(resultado.status)}`}>
                  {estadoTexto(resultado.status)}
                </span>
                <span className="dg-resultado__tiempo">{resultado.duracion} ms</span>
              </div>

              <p className="dg-resultado__mensaje">{resultado.mensaje}</p>

              {intercepcion && (
                <p className="dg-resultado__intercepcion">
                  <strong>{intercepcion.titulo}.</strong> {intercepcion.detalle}
                </p>
              )}

              <pre className="dg-cuerpo">{JSON.stringify(resultado.cuerpo, null, 2) ?? 'Sin cuerpo'}</pre>
            </div>
          )}
        </AsyncContent>
      </section>
    </main>
  )
}
