import { RejillaTarjetas } from '../tarjetas/RejillaTarjetas.jsx'
import { TarjetaArtista } from './TarjetaArtista.jsx'

const VACIO = {
  icon: '🎤',
  title: 'No hay artistas',
  message: 'Todavía no hay artistas para mostrar.',
}

const claveArtista = (artista) => artista.idArtista

/**
 * Lista de tarjetas de artista (ArtistaResponse[]) con carga, error y vacío.
 * `generosPorId` es opcional: un Map de idGenero a nombre.
 *
 * <ListaArtistas artistas={datos} cargando={cargando}
 *   error={error} onReintentar={reintentar} />
 */
export function ListaArtistas({
  artistas,
  generosPorId,
  vacio = VACIO,
  textoCarga = 'Cargando artistas…',
  ...resto
}) {
  return (
    <RejillaTarjetas
      {...resto}
      elementos={artistas}
      obtenerClave={claveArtista}
      renderTarjeta={(artista) => (
        <TarjetaArtista artista={artista} genero={generosPorId?.get(artista.idGenero)} />
      )}
      textoCarga={textoCarga}
      vacio={vacio}
    />
  )
}