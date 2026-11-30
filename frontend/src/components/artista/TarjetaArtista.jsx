import { Link } from 'react-router-dom'
import { rutaArtista } from '../../rutas.js'
import './tarjetaArtista.css'

/**
 * Tarjeta de un artista (ArtistaResponse) que enlaza a su detalle.
 *
 * <TarjetaArtista artista={artista} genero="Rock" />
 */
export function TarjetaArtista({ artista, genero }) {
  const inicial = artista.nombre.trim().charAt(0).toUpperCase()

  return (
    <Link className="ta-tarjeta" to={rutaArtista(artista.idArtista)}>
      <span className="ta-avatar" aria-hidden="true">
        {inicial}
      </span>
      <span className="ta-datos">
        <span className="ta-nombre">{artista.nombre}</span>
        <span className="ta-pais">{artista.pais}</span>
        {genero && <span className="ta-genero">{genero}</span>}
      </span>
    </Link>
  )
}