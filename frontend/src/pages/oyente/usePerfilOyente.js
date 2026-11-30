import { useCallback, useEffect, useState } from 'react'
import { obtenerMiUsuario } from '../../services/usuarios.js'

/**
 * Carga el perfil del oyente.
 * Devuelve { cargando, perfil, error, reintentar, actualizarPerfil }.
 */
export function usePerfilOyente() {
  const [estado, setEstado] = useState({ cargando: true, perfil: null, error: null })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true
    obtenerMiUsuario()
      .then((perfil) => {
        if (activo) setEstado({ cargando: false, perfil: perfil ?? null, error: null })
      })
      .catch((error) => {
        if (activo) setEstado({ cargando: false, perfil: null, error })
      })
    return () => {
      activo = false
    }
  }, [intento])

  const reintentar = useCallback(() => {
    setEstado({ cargando: true, perfil: null, error: null })
    setIntento((n) => n + 1)
  }, [])

  // Tras guardar, el formulario entrega el perfil nuevo para no volver a pedirlo.
  const actualizarPerfil = useCallback((perfil) => {
    setEstado({ cargando: false, perfil, error: null })
  }, [])

  return { ...estado, reintentar, actualizarPerfil }
}