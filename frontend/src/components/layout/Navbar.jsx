import { Link } from 'react-router-dom'
import { ROUTES } from '../../rutas.js'
import { Button } from '../ui'

export function Navbar({ sesion, menuAbierto, onAlternarMenu, onCerrarSesion, refBotonMenu }) {
  return (
    <header className="ly-navbar">
      <button
        ref={refBotonMenu}
        type="button"
        className="ui-btn ly-menu-btn"
        aria-expanded={menuAbierto}
        aria-controls="menu-lateral"
        aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
        onClick={onAlternarMenu}
      >
        <span aria-hidden="true">{menuAbierto ? '✕' : '☰'}</span>
      </button>

      <Link to={ROUTES.home} className="ly-marca">
        UDfy
      </Link>

      <div className="ly-sesion">
        {sesion ? (
          <>
            <span className="ly-rol">{sesion.rol}</span>
            <Button onClick={onCerrarSesion}>Cerrar sesión</Button>
          </>
        ) : (
          <Link className="ui-btn ui-btn--primary" to={ROUTES.login}>
            Iniciar sesión
          </Link>
        )}
      </div>
    </header>
  )
}