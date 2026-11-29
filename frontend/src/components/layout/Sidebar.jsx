import { NavLink } from 'react-router-dom'
import { ENLACES_COMUNES, ENLACES_POR_ROL, ENLACES_PUBLICOS } from './enlaces.js'

function claseEnlace({ isActive }) {
  return isActive ? 'ly-enlace ly-enlace--activo' : 'ly-enlace'
}

function Grupo({ titulo, enlaces, onNavegar }) {
  return (
    <div className="ly-grupo">
      <p className="ly-grupo__titulo">{titulo}</p>
      <ul>
        {enlaces.map(({ to, etiqueta, exacto }) => (
          <li key={to}>
            <NavLink to={to} end={exacto} className={claseEnlace} onClick={onNavegar}>
              {etiqueta}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Sidebar({ sesion, abierto, onNavegar }) {
  const propios = sesion ? (ENLACES_POR_ROL[sesion.rol] ?? []) : []

  return (
    <aside id="menu-lateral" className={abierto ? 'ly-sidebar ly-sidebar--abierto' : 'ly-sidebar'}>
      <nav aria-label="Navegación principal">
        <Grupo titulo="General" enlaces={ENLACES_PUBLICOS} onNavegar={onNavegar} />

        {sesion && (
          <>
            <Grupo titulo="Música" enlaces={ENLACES_COMUNES} onNavegar={onNavegar} />
            {propios.length > 0 ? (
              <Grupo titulo="Tu cuenta" enlaces={propios} onNavegar={onNavegar} />
            ) : (
              <p className="ly-vacio" role="status">
                Aún no hay secciones para tu rol.
              </p>
            )}
          </>
        )}
      </nav>
    </aside>
  )
}