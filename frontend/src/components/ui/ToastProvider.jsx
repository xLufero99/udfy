import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getErrorMessage } from './errorMessages.js'
import { ToastContext } from './toastContext.js'
import './ui.css'

const DEFAULT_DURATION = 4000
const MAX_TOASTS = 4

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (toast.duration <= 0) return undefined
    const timer = setTimeout(() => onClose(toast.id), toast.duration)
    return () => clearTimeout(timer)
  }, [toast.id, toast.duration, onClose])

  return (
    <div className={`ui-toast ui-toast--${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
      <p className="ui-toast__message">{toast.message}</p>
      <button
        type="button"
        className="ui-toast__close"
        aria-label="Cerrar notificación"
        onClick={() => onClose(toast.id)}
      >
        ×
      </button>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const show = useCallback((type, message, options = {}) => {
    const id = ++nextId.current
    const text = type === 'error' ? getErrorMessage(message) : String(message)
    const toast = { id, type, message: text, duration: options.duration ?? DEFAULT_DURATION }
    setToasts((list) => [...list, toast].slice(-MAX_TOASTS))
    return id
  }, [])

  const api = useMemo(
    () => ({
      success: (msg, opts) => show('success', msg, opts),
      error: (msg, opts) => show('error', msg, opts),
      info: (msg, opts) => show('info', msg, opts),
      warning: (msg, opts) => show('warning', msg, opts),
      dismiss,
    }),
    [show, dismiss],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="ui-toast-region" aria-live="polite">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onClose={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
