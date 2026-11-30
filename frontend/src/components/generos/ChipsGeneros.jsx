import { Link } from 'react-router-dom'
import { rutaCancionesGenero } from '../../rutas.js'
import './chipsGeneros.css'

/**
 * Chips de géneros: cada uno lleva a las canciones de ese género.
 *
 * <ChipsGeneros generos={[{ idGenero: 1, nombre: 'Rock' }]} activoId={1} />
 */
export function ChipsGeneros({ generos, activoId = null }) {
  return (
    <nav aria-label="Géneros musicales">
      <ul className="cg-lista">
        {generos.map(({ idGenero, nombre }) => {
          const activo = idGenero === activoId
          return (
            <li key={idGenero}>
              <Link
                to={rutaCancionesGenero(idGenero)}
                className={activo ? 'cg-chip cg-chip--activo' : 'cg-chip'}
                aria-current={activo ? 'page' : undefined}
              >
                {nombre}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}