const posicionDe = (cola, idCancion) => cola.findIndex((c) => c.idCancion === idCancion)

/** Añade al final si no está; devuelve la misma instancia si ya estaba. */
export function encolarEn(cola, cancion) {
  if (!cancion) return cola
  return posicionDe(cola, cancion.idCancion) >= 0 ? cola : [...cola, cancion]
}

/** Reproduce ahora: lo inserta después de la pista actual o salta a su posición. */
export function insertarEn(cola, indice, cancion) {
  if (!cancion) return { cola, indice }
  const posicion = posicionDe(cola, cancion.idCancion)
  if (posicion >= 0) return { cola, indice: posicion }
  const nueva = [...cola]
  nueva.splice(indice + 1, 0, cancion)
  return { cola: nueva, indice: indice + 1 }
}

/** Quita una pista y ajusta el índice; si se quita la actual pasa a la siguiente. */
export function quitarDe(cola, indice, idCancion) {
  const posicion = posicionDe(cola, idCancion)
  if (posicion < 0) return { cola, indice }

  const nueva = cola.filter((c) => c.idCancion !== idCancion)
  if (posicion === indice) {
    return { cola: nueva, indice: nueva.length ? Math.min(indice, nueva.length - 1) : -1 }
  }
  return { cola: nueva, indice: posicion < indice ? indice - 1 : indice }
}

export function avanzar(indice, total) {
  return indice < total - 1 ? indice + 1 : indice
}

export function retroceder(indice) {
  return indice > 0 ? indice - 1 : indice
}
