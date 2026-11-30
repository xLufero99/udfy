import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { rutaBusqueda } from '../../rutas.js'
import './barraBusqueda.css'

/**
 * Barra de búsqueda (D10). Al enviar lleva a /buscar?q=texto.
 * No llama a la API: la búsqueda se resuelve en BusquedaPage.
 *
 * <BarraBusqueda />                        // landing, vacía
 * <BarraBusqueda valorInicial="rock" />    // página de resultados
 */
export function BarraBusqueda({ valorInicial = '', etiqueta = 'Buscar artistas o géneros' }) {
  const navigate = useNavigate()
  const [texto, setTexto] = useState(valorInicial)

  function alEnviar(event) {
    event.preventDefault()
    const consulta = texto.trim()
    if (!consulta) return
    navigate(rutaBusqueda(consulta))
  }

  return (
    <form className="bb-form" role="search" onSubmit={alEnviar}>
      <label className="bb-etiqueta" htmlFor="bb-input">
        {etiqueta}
      </label>
      <div className="bb-fila">
        <input
          id="bb-input"
          type="search"
          className="bb-input"
          value={texto}
          maxLength={80}
          placeholder="Busca un artista, un país o un género…"
          autoComplete="off"
          onChange={(event) => setTexto(event.target.value)}
        />
        <button type="submit" className="ui-btn ui-btn--primary" disabled={!texto.trim()}>
          Buscar
        </button>
      </div>
    </form>
  )
}