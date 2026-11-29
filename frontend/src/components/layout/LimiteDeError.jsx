import { Component } from 'react'
import { ErrorState } from '../ui'

/**
 * Si una pantalla falla al renderizar (o no carga su código), muestra un aviso
 * y deja funcionando la navbar, el menú y el footer.
 * No captura errores de peticiones ni de eventos.
 */
export class LimiteDeError extends Component {
  state = { fallo: false }

  static getDerivedStateFromError() {
    return { fallo: true }
  }

  render() {
    if (!this.state.fallo) return this.props.children

    return (
      <div className="ly-aviso">
        <ErrorState
          error="No se pudo mostrar esta pantalla."
          onRetry={() => this.setState({ fallo: false })}
        />
      </div>
    )
  }
}