import { useEffect, useState } from 'react'
import { useAuth } from './auth/authContext.js'
import { currentPath, navigateTo, ROUTES } from './auth/navigate.js'
import { useToast } from './components/ui'
import DiagnosticoHttpPage from './pages/diagnostico/DiagnosticoHttpPage.jsx'
import LoginPage from './pages/login/LoginPage.jsx'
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
          Iniciar sesión
        </button>
      </div>
    </section>
  )
}

function App() {
  const ruta = useRuta()
  const toast = useToast()
  const { autenticado, sesion, cierraSesion } = useAuth()

  const irA = (destino) => navigateTo(destino)

  function alCerrarSesion() {
    cierraSesion()
    toast.success('Sesión cerrada')
    navigateTo(ROUTES.login)
  }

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
        </nav>
        <div className="shell-sesion">
          {autenticado ? (
            <>
              <span className="shell-chip">{sesion.rol}</span>
              <button type="button" className="ui-btn" onClick={alCerrarSesion}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <BotonNav destino={ROUTES.login} etiqueta="Iniciar sesión" activo={ruta === ROUTES.login} />
          )}
        </div>
      </header>

      <main className="shell-main">
        {ruta === ROUTES.diagnostico && <DiagnosticoHttpPage />}
        {ruta === ROUTES.login && <LoginPage />}
        {ruta !== ROUTES.diagnostico && ruta !== ROUTES.login && <Portada irA={irA} />}
      </main>
    </div>
  )
}

export default App
