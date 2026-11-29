import { useCallback, useMemo, useState } from 'react'
import { ColaContext } from './colaContext.js'
import { avanzar, encolarEn, insertarEn, quitarDe, retroceder } from './logicaCola.js'

/**
 * Cola de reproducción compartida por toda la app (N6).
 * Vive encima de las rutas, así sobrevive a la navegación y el
 * mini-player puede mantener el iframe de YouTube entre pantallas.
 */
export function ColaProvider({ children }) {
  const [cola, setCola] = useState([])
  const [indice, setIndice] = useState(-1)

  const actual = indice >= 0 && indice < cola.length ? cola[indice] : null

  const encolar = useCallback((cancion) => {
    setCola((lista) => encolarEn(lista, cancion))
  }, [])

  const reproducirAhora = useCallback(
    (cancion) => {
      setCola((lista) => {
        const { cola: nueva, indice: nuevoIndice } = insertarEn(lista, indice, cancion)
        setIndice(nuevoIndice)
        return nueva
      })
    },
    [indice],
  )

  const quitar = useCallback(
    (idCancion) => {
      setCola((lista) => {
        const { cola: nueva, indice: nuevoIndice } = quitarDe(lista, indice, idCancion)
        setIndice(nuevoIndice)
        return nueva
      })
    },
    [indice],
  )

  const limpiar = useCallback(() => {
    setCola([])
    setIndice(-1)
  }, [])

  const siguiente = useCallback(() => {
    setIndice((i) => avanzar(i, cola.length))
  }, [cola.length])

  const anterior = useCallback(() => {
    setIndice((i) => retroceder(i))
  }, [])

  const estaEnCola = useCallback(
    (idCancion) => cola.some((c) => c.idCancion === idCancion),
    [cola],
  )

  const value = useMemo(
    () => ({
      cola,
      actual,
      indice,
      encolar,
      reproducirAhora,
      quitar,
      limpiar,
      siguiente,
      anterior,
      estaEnCola,
    }),
    [cola, actual, indice, encolar, reproducirAhora, quitar, limpiar, siguiente, anterior, estaEnCola],
  )

  return <ColaContext.Provider value={value}>{children}</ColaContext.Provider>
}
