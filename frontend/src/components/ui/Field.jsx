import { useId } from 'react'
import './ui.css'

/**
 * Campos de formulario del sistema de diseño (D1): etiqueta + control + ayuda/error.
 *
 * <Input label="Email" type="email" value={email} onChange={...} hint="Usa tu correo institucional." />
 * <Input label="Contraseña" type="password" error="Mínimo 8 caracteres." />
 * <Select label="Género" value={id} onChange={...}>
 *   <option value="">Elige uno</option>
 * </Select>
 *
 * Aceptan cualquier atributo normal de <input> / <select> (required, min, disabled...).
 */
function Field({ label, hint, error, id, children }) {
  const noteId = `${id}-nota`
  return (
    <div className="ui-field">
      <label htmlFor={id} className="ui-label">
        {label}
      </label>
      {children(error || hint ? noteId : undefined)}
      {error ? (
        <p id={noteId} className="ui-field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={noteId} className="ui-field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function Input({ label, hint, error, className = '', ...props }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(describedBy) => (
        <input
          id={id}
          className={`ui-input${className ? ` ${className}` : ''}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          {...props}
        />
      )}
    </Field>
  )
}

export function Select({ label, hint, error, className = '', children, ...props }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(describedBy) => (
        <select
          id={id}
          className={`ui-input${className ? ` ${className}` : ''}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          {...props}
        >
          {children}
        </select>
      )}
    </Field>
  )
}