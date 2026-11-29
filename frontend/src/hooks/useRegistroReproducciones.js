import { useCallback } from 'react'
import { useAuth } from '../auth/authContext.js'
import { useToast } from '../components/ui'
import { aMinutos, mensajeErrorReproduccion, registrarReproduccion } from '../services/reproducciones.js'

/**
 * N5: registra una reproducción (solo OYENTE) y avisa en pantalla.
 * Devuelve una función (idCancion, segundos, completada) que no hace
 * nada si quien escucha no es oyente o no escuchó nada.
 */
export function useRegistroReproducciones() {
  const toast = useToast()
  const { rol } = useAuth()
  const esOyente = rol === 'OYENTE'

  return useCallback(
    (idCancion, segundos, completada) => {
      if (!esOyente || !idCancion || !(segundos > 0)) return Promise.resolve()

      const minutos = aMinutos(segundos)
      return registrarReproduccion({ idCancion, minutosReproducidos: minutos, completada })
        .then((respuesta) => {
          toast.success(
            `Reproducción registrada (#${respuesta?.idReproduccion ?? '—'}) · ${minutos} min${completada ? ' · completada' : ''}`,
          )
        })
        .catch((error) => {
          toast.error(mensajeErrorReproduccion(error))
        })
    },
    [esOyente, toast],
  )
}
