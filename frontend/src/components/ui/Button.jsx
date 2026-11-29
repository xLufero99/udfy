/*Botón del sistema de diseño (D1)*/
import './ui.css'

const VARIANTES = {
  secondary: '',
  primary: ' ui-btn--primary',
  danger: ' ui-btn--danger',
  'danger-outline': ' ui-btn--danger-outline',
}


export function Button({
  variant = 'secondary',
  loading = false,
  loadingLabel = 'Procesando…',
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`ui-btn${VARIANTES[variant] ?? ''}${className ? ` ${className}` : ''}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? loadingLabel : children}
    </button>
  )
}