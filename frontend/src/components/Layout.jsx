import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/authContext.js'
import { MiniPlayer } from './cola/MiniPlayer.jsx'
import { ROUTES } from '../rutas.js'
import { useToast } from './ui'
import '../app-shell.css'

const ENLACES_POR_ROL = {
  OYENTE: [{ to: ROUTES.historial, etiqueta: 'Historial' }],
  ANALISTA: [{ to: ROUTES.reportes, etiqueta: 'Reportes' }],
  ARTISTA: [
    { to: ROUTES.perfilArtista, etiqueta: 'Mi perfil' },
    { to: ROUTES.misCanciones, etiqueta: 'Mis canciones' },
    { to: ROUTES.nuevaCancion, etiqueta: 'Nueva canción' },
    { to: ROUTES.topCanciones, etiqueta: 'Top' },
  ],
  ADMIN: [
    { to: ROUTES.reportes, etiqueta: 'Reportes' },
    { to: ROUTES.generosAdmin, etiqueta: 'Géneros' },
    { to: ROUTES.artistasAdmin, etiqueta: 'Artistas' },
    { to: ROUTES.cuentas, etiqueta: 'Cuentas' },
  ],
}

function EnlaceNav({ to, etiqueta, final = false }) {
  return (
    <NavLink
      to={to}
      end={final}
      className={({ isActive }) => `ui-btn shell-nav__btn${isActive ? ' shell-nav__btn--activo' : ''}`}
    >
      {etiqueta}
    </NavLink>
  )
}

export function Layout() {
  const toast = useToast()
  const navigate = useNavigate()
  const { autenticado, sesion, cierraSesion } = useAuth()

  const enlacesRol = autenticado ? (ENLACES_POR_ROL[sesion.rol] ?? []) : []

  function alCerrarSesion() {
    cierraSesion()
    toast.success('Sesión cerrada')
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <div className="shell">
      <header className="shell-nav">
        <NavLink to={ROUTES.home} className="shell-marca">
          UDfy
        </NavLink>
        <nav className="shell-nav__enlaces" aria-label="Navegación principal">
          <EnlaceNav to={ROUTES.home} etiqueta="Inicio" final />
          {enlacesRol.map((enlace) => (
            <EnlaceNav key={enlace.to} to={enlace.to} etiqueta={enlace.etiqueta} />
          ))}
          {autenticado && <EnlaceNav to={ROUTES.reproductor} etiqueta="Reproductor" />}
          <EnlaceNav to={ROUTES.diagnostico} etiqueta="Cliente HTTP" />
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
            <EnlaceNav to={ROUTES.login} etiqueta="Iniciar sesión" />
          )}
        </div>
      </header>

      <main className="shell-main">
        <Outlet />
      </main>

      <MiniPlayer />
    </div>
  )
}
