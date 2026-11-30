import { useParams } from 'react-router-dom'
import { ChipsGeneros } from '../../components/generos/ChipsGeneros.jsx'
import { AsyncContent, EmptyState, SkeletonText } from '../../components/ui'
import { useConsulta } from '../../hooks/useConsulta.js'
import { listarGeneros } from '../../services/generos.js'
import CancionesGenero from './CancionesGenero.jsx'
import './generos.css'

function ContenidoGenero({ idActivo, activo }) {
  if (idActivo === null) {
    return (
      <EmptyState
        icon="🎧"
        title="Elige un género"
        message="Toca uno de los chips para ver sus canciones."
      />
    )
  }
  if (!activo) {
    return (
      <EmptyState
        icon="🔎"
        title="Género no encontrado"
        message="Ese género no existe. Elige otro de la lista."
      />
    )
  }
  return <CancionesGenero key={activo.idGenero} idGenero={activo.idGenero} nombre={activo.nombre} />
}

/**
 * D7 · Chips de géneros y canciones filtradas por género.
 * Rutas: /generos (solo chips) y /genero/:idGenero/canciones. Cualquier rol con sesión.
 */
export default function GenerosPage() {
  const { idGenero } = useParams()
  const { cargando, datos, error, reintentar } = useConsulta(listarGeneros, 'generos')

  const generos = Array.isArray(datos) ? datos : []
  const idActivo = idGenero === undefined ? null : Number(idGenero)
  const activo = generos.find((genero) => genero.idGenero === idActivo)

  return (
    <section className="gen-page">
      <header className="gen-cabecera">
        <h1>Explorar géneros</h1>
        <p>Elige un género y descubre su música.</p>
      </header>

      <AsyncContent
        loading={cargando}
        error={error}
        isEmpty={generos.length === 0}
        onRetry={reintentar}
        skeleton={<SkeletonText lines={2} label="Cargando géneros…" />}
        empty={
          <EmptyState
            icon="🎼"
            title="Todavía no hay géneros"
            message="Un administrador debe crearlos primero."
          />
        }
      >
        <ChipsGeneros generos={generos} activoId={idActivo} />
        <ContenidoGenero idActivo={idActivo} activo={activo} />
      </AsyncContent>
    </section>
  )
}