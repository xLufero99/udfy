import { useEffect, useState } from 'react'
import { currentPath, navigateTo, ROUTES } from './auth/navigate.js'
import DiagnosticoHttpPage from './pages/diagnostico/DiagnosticoHttpPage.jsx'
import './app-shell.css'

function useRuta() {
  const [ruta, setRuta] = useState(currentPath)

  useEffect(() => {
    const alNavegar = () => setRuta(currentPath())
    window.addEventListener('popstate', alNavegar)
    return () => window.removeEventListener('popstate', alNavegar)
  }, [])

  return ruta
}

function BotonNav({ destino, etiqueta, activo }) {
  return (
    <button
      type="button"
      className={`ui-btn shell-nav__btn${activo ? ' shell-nav__btn--activo' : ''}`}
      aria-current={activo ? 'page' : undefined}
      onClick={() => navigateTo(destino)}
    >
      {etiqueta}
    </button>
  )
}

function Portada({ irA }) {
  return (
    <section className="shell-hero">
      <h1>UDfy</h1>
      <p>
        Plataforma de streaming musical de la Universidad Distrital. El frontend consume la API REST
        desplegada en Railway.
      </p>
      <div className="shell-hero__acciones">
        <button type="button" className="ui-btn" onClick={() => irA(ROUTES.diagnostico)}>
          Ver el cliente HTTP
        </button>
        <button type="button" className="ui-btn" onClick={() => irA(ROUTES.login)}>
          Ir al login
        </button>
      </div>
    </section>
  )
}

function LoginPendiente({ irA }) {
  return (
    <section className="shell-hero">
      <h1>Iniciar sesión</h1>
      <p>
        El formulario de login entra en el issue N2. Cuando el backend responde 401, el interceptor
        borra el token y trae al usuario a esta pantalla.
      </p>
      <div className="shell-hero__acciones">
        <button type="button" className="ui-btn" onClick={() => irA(ROUTES.diagnostico)}>
          Ir al diagnóstico del cliente HTTP
        </button>
      </div>
    </section>
  )
}

function App() {
  const ruta = useRuta()

  const irA = (destino) => navigateTo(destino)

  return (
    <div className="shell">
      <header className="shell-nav">
        <span className="shell-nav__marca">UDfy</span>
        <nav className="shell-nav__enlaces" aria-label="Navegación principal">
          <BotonNav destino={ROUTES.home} etiqueta="Inicio" activo={ruta === ROUTES.home} />
          <BotonNav
            destino={ROUTES.diagnostico}
            etiqueta="Cliente HTTP"
            activo={ruta === ROUTES.diagnostico}
          />
          <BotonNav destino={ROUTES.login} etiqueta="Login" activo={ruta === ROUTES.login} />
        </nav>
      </header>

      <main className="shell-main">
        {ruta === ROUTES.diagnostico && <DiagnosticoHttpPage />}
        {ruta === ROUTES.login && <LoginPendiente irA={irA} />}
        {ruta !== ROUTES.diagnostico && ruta !== ROUTES.login && <Portada irA={irA} />}
      </main>
    </div>
  )
}

export default App
