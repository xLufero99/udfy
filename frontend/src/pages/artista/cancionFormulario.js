import { linkDesdeId } from '../../utils/youtube.js'

export const FECHA_MIN = '1900-01-01'

export const CANCION_VACIA = {
  titulo: '',
  idGenero: '',
  minutos: '',
  segundos: '',
  youtubeLink: '',
  fechaLanzamiento: '',
}

/**
 * CancionResponse → valores del formulario.
 * El backend solo devuelve `youtubeId`, así que el link se reconstruye para poder reenviarlo en el PUT.
 */
export function cancionAFormulario(cancion) {
  const total = Number(cancion?.duracionSegundos) || 0
  return {
    titulo: cancion?.titulo ?? '',
    idGenero: cancion?.idGenero != null ? String(cancion.idGenero) : '',
    minutos: total ? String(Math.floor(total / 60)) : '',
    segundos: total ? String(total % 60) : '',
    youtubeLink: linkDesdeId(cancion?.youtubeId),
    fechaLanzamiento: cancion?.fechaLanzamiento ?? '',
  }
}
