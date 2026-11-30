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

/** 3.52 (minutos decimales) → "3 min 31 s" · 0.5 → "30 s" · 125.5 → "2 h 5 min" */
export function formatearMinutos(minutos) {
  const m = Number(minutos)
  if (!Number.isFinite(m) || m < 0) return ''
  const total = Math.round(m * 60)
  const horas = Math.floor(total / 3600)
  const min = Math.floor((total % 3600) / 60)
  const seg = total % 60
  if (horas > 0) return `${horas} h ${min} min`
  if (min > 0) return seg > 0 ? `${min} min ${seg} s` : `${min} min`
  return `${seg} s`
}