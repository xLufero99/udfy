import { useEffect, useId, useRef } from 'react'
import './ui.css'

/**
 * Modal genérico (D1). Usa <dialog> nativo: atrapa el foco y cierra con Escape.
 * Para pedir una confirmación sí/no usa ConfirmDialog; para cualquier otro
 * contenido (formularios, detalles) usa este.
 *
 * `actions` es opcional; se muestra abajo a la derecha junto a un botón "Cerrar".
 */
export function Modal({ open, title, onClose, actions, closeLabel = 'Cerrar', children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function alPulsarEscape(event) {
    event.preventDefault() // el estado lo controla `open`, no el navegador
    onClose()
  }

  function alPulsarFondo(event) {
    if (event.target === ref.current) onClose()
  }

  return (
    <dialog
      ref={ref}
      className="ui-dialog"
      aria-labelledby={titleId}
      onCancel={alPulsarEscape}
      onClick={alPulsarFondo}
    >
      <div className="ui-dialog__content">
        <h2 id={titleId} className="ui-dialog__title">
          {title}
        </h2>
        <div className="ui-dialog__body">{children}</div>
        <div className="ui-dialog__actions">
          <button type="button" className="ui-btn" onClick={onClose}>
            {closeLabel}
          </button>
          {actions}
        </div>
      </div>
    </dialog>
  )
}