import { useEffect, useRef, useState } from 'react'

/**
 * Ejecuta una consulta a la API y devuelve { cargando, datos, error, reintentar }.
 * `clave` identifica la consulta: cuando cambia (otra página, otro género…) se vuelve a pedir.
 *
 * const { cargando, datos, error, reintentar } = useConsulta(() => listarGeneros(), 'generos')
 */
export function useConsulta(consultar, clave) {
  const [intento, setIntento] = useState(0)
  const [resultado, setResultado] = useState(null)
  const consultarRef = useRef(consultar)
  const claveCompleta = `${clave}#${intento}`

  // Siempre se usa la versión más reciente de `consultar` sin volver a pedir en cada render.
  useEffect(() => {
    consultarRef.current = consultar
  })

  useEffect(() => {
    let activo = true
    consultarRef
      .current()
      .then((datos) => {
        if (activo) setResultado({ clave: claveCompleta, datos, error: null })
      })
      .catch((error) => {
        if (activo) setResultado({ clave: claveCompleta, datos: null, error })
      })
    return () => {
      activo = false
    }
  }, [claveCompleta])

  const listo = resultado?.clave === claveCompleta

  return {
    cargando: !listo,
    datos: listo ? resultado.datos : null,
    error: listo ? resultado.error : null,
    reintentar: () => setIntento((n) => n + 1),
  }
}