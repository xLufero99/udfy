import { useEffect, useId, useRef } from 'react'
import './ui.css'

/**
 * Modal de confirmación accesible (usa <dialog> nativo: atrapa el foco y cierra con Escape).
 *
 * <ConfirmDialog
 *   open={abierto}
 *   title="¿Eliminar artista?"
 *   confirmLabel="Eliminar"
 *   danger
 *   loading={eliminando}
 *   error={mensajeError}          // opcional: se muestra dentro del modal
 *   onConfirm={eliminar}
 *   onCancel={() => setAbierto(false)}
 * >
 *   Esta acción no se puede deshacer.
 * </ConfirmDialog>
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  loading = false,
  error = '',
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null)
  const titleId = useId()
  const bodyId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function onDialogCancel(event) {
    // Escape: no cerrar mientras se procesa
    event.preventDefault()
    if (!loading) onCancel()
  }

  function onBackdropClick(event) {
    if (event.target === ref.current && !loading) onCancel()
  }

  return (
    <dialog
      ref={ref}
      className="ui-dialog"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onCancel={onDialogCancel}
      onClick={onBackdropClick}
    >
      <div className="ui-dialog__content">
        <h2 id={titleId} className="ui-dialog__title">
          {title}
        </h2>
        <div id={bodyId} className="ui-dialog__body">
          {children}
        </div>
        {error && (
          <p className="ui-dialog__error" role="alert">
            {error}
          </p>
        )}
        <div className="ui-dialog__actions">
          <button type="button" className="ui-btn" onClick={onCancel} disabled={loading} autoFocus>
            {error ? 'Cerrar' : cancelLabel}
          </button>
          {!error && (
            <button
              type="button"
              className={`ui-btn ${danger ? 'ui-btn--danger' : 'ui-btn--primary'}`}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? 'Procesando…' : confirmLabel}
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
