/** 215 → "3:35" */
export function formatearDuracion(segundos) {
  const s = Number(segundos)
  if (!Number.isFinite(s) || s < 0) return ''
  const min = Math.floor(s / 60)
  const seg = Math.floor(s % 60)
  return `${min}:${String(seg).padStart(2, '0')}`
}

/** "2023-05-18" → "18 may 2023" (sin desfase de zona horaria) */
export function formatearFechaCorta(fechaIso) {
  if (!fechaIso) return ''
  const [anio, mes, dia] = fechaIso.split('-').map(Number)
  if (!anio || !mes || !dia) return fechaIso
  return new Date(anio, mes - 1, dia).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "2026-11-29T05:35:15Z" → "29 nov 2026, 5:35 a. m." (fecha y hora local) */
export function formatearFechaHora(fechaIso) {
  if (!fechaIso) return ''
  const fecha = new Date(fechaIso)
  return Number.isNaN(fecha.getTime())
    ? fechaIso
    : fecha.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })
}

/** 1234 → "1.234" */
export function formatearNumero(n) {
  return Number(n ?? 0).toLocaleString('es-CO')
}

/** Miniatura oficial de YouTube para un youtubeId. */
export function miniaturaYoutube(youtubeId) {
  return youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg` : ''
}
