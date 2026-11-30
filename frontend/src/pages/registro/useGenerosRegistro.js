import { useCallback, useEffect, useState } from 'react'
import { listarGenerosPublicos } from '../../services/registro.js'

/**
 * Carga la lista de géneros para el registro de artista.
 * Devuelve { cargando, generos, error, reintentar }.
 */
export function useGenerosRegistro() {
  const [estado, setEstado] = useState({ cargando: true, generos: [], error: null })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true
    listarGenerosPublicos()
      .then((lista) => {
        if (activo) setEstado({ cargando: false, generos: lista ?? [], error: null })
      })
      .catch((error) => {
        if (activo) setEstado({ cargando: false, generos: [], error })
      })
    return () => {
      activo = false
    }
  }, [intento])

  const reintentar = useCallback(() => {
    setEstado({ cargando: true, generos: [], error: null })
    setIntento((n) => n + 1)
  }, [])

  return { ...estado, reintentar }
}