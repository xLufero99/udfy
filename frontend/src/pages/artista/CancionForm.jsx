import { useState } from 'react'
import { extraerYoutubeId } from '../../utils/youtube.js'
import { formatearDuracion, miniaturaYoutube } from '../../utils/format.js'
import { CANCION_VACIA, FECHA_MIN } from './cancionFormulario.js'
import '../admin/admin.css'
import './artista.css'

/** [clave del error, sufijo del id del campo] en el orden en que aparecen en pantalla. */
const ORDEN_CAMPOS = [
  ['titulo', 'titulo'],
  ['idGenero', 'genero'],
  ['fechaLanzamiento', 'fecha'],
  ['duracion', 'minutos'],
  ['youtubeLink', 'youtube'],
]

function validar(form) {
  const e = {}
  if (!form.titulo.trim()) e.titulo = 'Escribe el título.'
  if (!form.idGenero) e.idGenero = 'Elige un género.'

  const min = form.minutos === '' ? 0 : Number(form.minutos)
  const seg = form.segundos === '' ? 0 : Number(form.segundos)
  if (!Number.isInteger(min) || min < 0 || !Number.isInteger(seg) || seg < 0 || seg > 59) {
    e.duracion = 'Usa minutos enteros y segundos entre 0 y 59.'
  } else if (min * 60 + seg <= 0) {
    e.duracion = 'La duración debe ser mayor que cero.'
  }

  if (!form.youtubeLink.trim()) e.youtubeLink = 'Pega el link del video de YouTube.'
  else if (!extraerYoutubeId(form.youtubeLink)) e.youtubeLink = 'No es un link de YouTube válido.'

  if (!form.fechaLanzamiento) e.fechaLanzamiento = 'Elige la fecha de lanzamiento.'
  else if (form.fechaLanzamiento < FECHA_MIN) e.fechaLanzamiento = 'La fecha debe ser desde 1900.'
  return e
}

/** Valores del formulario → body que espera el backend. */
function aRequest(form) {
  return {
    titulo: form.titulo.trim(),
    idGenero: Number(form.idGenero),
    duracionSegundos: (Number(form.minutos) || 0) * 60 + (Number(form.segundos) || 0),
    youtubeLink: form.youtubeLink.trim(),
    fechaLanzamiento: form.fechaLanzamiento,
  }
}

/**
 * Formulario de canción compartido por "crear" (A4) y "editar" (A5).
 * `onSubmit(body)` recibe el body listo para POST/PUT y debe devolver una promesa.
 * Si `onSubmit` resuelve `true`, el formulario se limpia (útil para "crear otra").
 */
export default function CancionForm({
  idForm = 'cancion',
  valoresIniciales = CANCION_VACIA,
  generos,
  submitLabel = 'Guardar',
  enviandoLabel = 'Guardando…',
  onSubmit,
  onCancel,
  exigirCambios = false,
}) {
  const [form, setForm] = useState(valoresIniciales)
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)

  const youtubeId = extraerYoutubeId(form.youtubeLink)
  const duracion = (Number(form.minutos) || 0) * 60 + (Number(form.segundos) || 0)
  const hayCambios = Object.keys(form).some((k) => String(form[k]).trim() !== String(valoresIniciales[k]).trim())

  function actualizar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
    const clave = campo === 'minutos' || campo === 'segundos' ? 'duracion' : campo
    if (errores[clave]) setErrores((e) => ({ ...e, [clave]: undefined }))
  }

  async function enviar(event) {
    event.preventDefault()
    const nuevos = validar(form)
    setErrores(nuevos)
    if (Object.keys(nuevos).length) {
      // aria-invalid aún no está pintado en este momento: se enfoca por el orden visual de los campos.
      const primero = ORDEN_CAMPOS.find(([clave]) => nuevos[clave])
      if (primero) document.getElementById(`${idForm}-${primero[1]}`)?.focus()
      return
    }
    setEnviando(true)
    try {
      const limpiar = await onSubmit(aRequest(form))
      if (limpiar === true) setForm(CANCION_VACIA)
    } finally {
      setEnviando(false)
    }
  }

  const err = (id) => errores[id] && (
    <p id={`${idForm}-${id}-error`} className="adm-field-error">
      {errores[id]}
    </p>
  )
  const aria = (id) => ({
    'aria-invalid': errores[id] ? 'true' : undefined,
    'aria-describedby': errores[id] ? `${idForm}-${id}-error` : undefined,
  })

  return (
    <form id={idForm} className="adm-panel adm-form-grid" onSubmit={enviar} noValidate>
      <div className="adm-field adm-field--full">
        <label className="adm-label" htmlFor={`${idForm}-titulo`}>
          Título
        </label>
        <input
          id={`${idForm}-titulo`}
          className="adm-input"
          value={form.titulo}
          autoComplete="off"
          onChange={(e) => actualizar('titulo', e.target.value)}
          disabled={enviando}
          {...aria('titulo')}
        />
        {err('titulo')}
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor={`${idForm}-genero`}>
          Género
        </label>
        <select
          id={`${idForm}-genero`}
          className="adm-input"
          value={form.idGenero}
          onChange={(e) => actualizar('idGenero', e.target.value)}
          disabled={enviando}
          {...aria('idGenero')}
        >
          <option value="">Elige un género</option>
          {generos.map((g) => (
            <option key={g.idGenero} value={String(g.idGenero)}>
              {g.nombre}
            </option>
          ))}
        </select>
        {err('idGenero')}
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor={`${idForm}-fecha`}>
          Fecha de lanzamiento
        </label>
        <input
          id={`${idForm}-fecha`}
          type="date"
          className="adm-input"
          min={FECHA_MIN}
          value={form.fechaLanzamiento}
          onChange={(e) => actualizar('fechaLanzamiento', e.target.value)}
          disabled={enviando}
          {...aria('fechaLanzamiento')}
        />
        {err('fechaLanzamiento')}
      </div>

      <fieldset className="adm-field art-duracion" aria-describedby={errores.duracion ? `${idForm}-duracion-error` : undefined}>
        <legend className="adm-label">Duración</legend>
        <div className="art-duracion__inputs">
          <input
            id={`${idForm}-minutos`}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            className="adm-input"
            placeholder="0"
            aria-label="Minutos"
            value={form.minutos}
            onChange={(e) => actualizar('minutos', e.target.value)}
            disabled={enviando}
            aria-invalid={errores.duracion ? 'true' : undefined}
          />
          <span aria-hidden="true">min</span>
          <input
            id={`${idForm}-segundos`}
            type="number"
            inputMode="numeric"
            min={0}
            max={59}
            step={1}
            className="adm-input"
            placeholder="0"
            aria-label="Segundos"
            value={form.segundos}
            onChange={(e) => actualizar('segundos', e.target.value)}
            disabled={enviando}
            aria-invalid={errores.duracion ? 'true' : undefined}
          />
          <span aria-hidden="true">seg</span>
          {duracion > 0 && !errores.duracion && <span className="adm-muted">= {formatearDuracion(duracion)}</span>}
        </div>
        {err('duracion')}
      </fieldset>

      <div className="adm-field adm-field--full">
        <label className="adm-label" htmlFor={`${idForm}-youtube`}>
          Link de YouTube
        </label>
        <input
          id={`${idForm}-youtube`}
          type="url"
          inputMode="url"
          className="adm-input"
          placeholder="https://www.youtube.com/watch?v=…"
          value={form.youtubeLink}
          onChange={(e) => actualizar('youtubeLink', e.target.value)}
          disabled={enviando}
          {...aria('youtubeLink')}
        />
        {err('youtubeLink') || (
          <p className="adm-hint">Acepta links de youtube.com/watch, youtu.be, /shorts/ y /embed/.</p>
        )}
        {youtubeId && (
          <div className="art-preview">
            <img src={miniaturaYoutube(youtubeId)} alt="Miniatura del video" className="art-preview__img" />
            <div>
              <p className="adm-label">Video detectado ✓</p>
              <p className="adm-muted">ID: {youtubeId}</p>
            </div>
          </div>
        )}
      </div>

      <div className="adm-form-actions">
        {onCancel && (
          <button type="button" className="ui-btn" onClick={onCancel} disabled={enviando}>
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="ui-btn ui-btn--primary"
          disabled={enviando || (exigirCambios && !hayCambios)}
        >
          {enviando ? enviandoLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}
