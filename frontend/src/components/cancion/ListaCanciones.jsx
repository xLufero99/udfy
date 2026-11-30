import { RejillaTarjetas } from '../tarjetas/RejillaTarjetas.jsx'
import { TarjetaCancion } from './TarjetaCancion.jsx'

const VACIO = {
  title: 'No hay canciones',
  message: 'Todavía no hay música para mostrar.',
}

const claveCancion = (cancion) => cancion.idCancion
const pintarCancion = (cancion) => <TarjetaCancion cancion={cancion} />

/**
 * Lista de tarjetas de canción (CancionResponse[]) con carga, error y vacío.
 *
 * <ListaCanciones canciones={datos?.content} cargando={cargando}
 *   error={error} onReintentar={reintentar} />
 */
export function ListaCanciones({ canciones, vacio = VACIO, textoCarga = 'Cargando canciones…', ...resto }) {
  return (
    <RejillaTarjetas
      {...resto}
      elementos={canciones}
      obtenerClave={claveCancion}
      renderTarjeta={pintarCancion}
      textoCarga={textoCarga}
      vacio={vacio}
    />
  )
}