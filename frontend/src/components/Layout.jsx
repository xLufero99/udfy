import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import '../app-shell.css'
import { useAuth } from '../auth/authContext.js'
import { ROUTES } from '../rutas.js'
import { MiniPlayer } from './cola/MiniPlayer.jsx'
import { Footer } from './layout/Footer.jsx'
import { LimiteDeError } from './layout/LimiteDeError.jsx'
import { Navbar } from './layout/Navbar.jsx'
import { Sidebar } from './layout/Sidebar.jsx'
import { SkeletonText, useToast } from './ui'
import './layout/layout.css'

// Desde este ancho el menú lateral queda fijo (igual que en layout.css).
const ESCRITORIO = '(min-width: 1024px)'

export function Layout() {
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { sesion, cierraSesion } = useAuth()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const refBotonMenu = useRef(null)

  const cerrarMenu = useCallback(() => setMenuAbierto(false), [])

  useEffect(() => {
    if (!menuAbierto) return undefined

    function alPulsarTecla(event) {
      if (event.key !== 'Escape') return
      cerrarMenu()
      refBotonMenu.current?.focus()
    }
    const escritorio = window.matchMedia(ESCRITORIO)

    document.addEventListener('keydown', alPulsarTecla)
    escritorio.addEventListener('change', cerrarMenu)
    return () => {
      document.removeEventListener('keydown', alPulsarTecla)
      escritorio.removeEventListener('change', cerrarMenu)
    }
  }, [menuAbierto, cerrarMenu])

  function alCerrarSesion() {
    cerrarMenu()
    cierraSesion()
    toast.success('Sesión cerrada')
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <div className="ly">
      <Navbar
        sesion={sesion}
        menuAbierto={menuAbierto}
        onAlternarMenu={() => setMenuAbierto((abierto) => !abierto)}
        onCerrarSesion={alCerrarSesion}
        refBotonMenu={refBotonMenu}
      />

      <div className="ly-cuerpo">
        <Sidebar sesion={sesion} abierto={menuAbierto} onNavegar={cerrarMenu} />
        {menuAbierto && (
          <button type="button" className="ly-fondo" aria-label="Cerrar menú" onClick={cerrarMenu} />
        )}

        <div className="ly-contenido" inert={menuAbierto}>
          <main className="ly-main">
            <LimiteDeError key={pathname}>
              <Suspense
                fallback={
                  <div className="ly-aviso">
                    <SkeletonText lines={4} label="Cargando pantalla..." />
                  </div>
                }
              >
                <Outlet />
              </Suspense>
            </LimiteDeError>
          </main>
          <Footer />
        </div>
      </div>

      <MiniPlayer />
    </div>
  )
}