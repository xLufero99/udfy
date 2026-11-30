import { ListaArtistas } from '../../components/artista/ListaArtistas.jsx'
import { useConsulta } from '../../hooks/useConsulta.js'
import { listarArtistas } from '../../services/artistas.js'
import { useGenerosPorId } from './useGenerosPorId.js'
import './artistas.css'

const SIN_ARTISTAS = {
  icon: '🎤',
  title: 'Todavía no hay artistas',
  message: 'Cuando se registren, aparecerán aquí.',
}

function porNombre(a, b) {
  return a.nombre.localeCompare(b.nombre, 'es')
}

/** D8 · Listado de artistas (GET /api/artistas). Cualquier rol con sesión. */
export default function ArtistasPage() {
  const { cargando, datos, error, reintentar } = useConsulta(listarArtistas, 'artistas')
  const generos = useGenerosPorId()
  const artistas = Array.isArray(datos) ? datos.toSorted(porNombre) : []

  return (
    <section className="art-page">
      <header className="art-cabecera">
        <h1>Explorar artistas</h1>
        <p>Elige un artista para conocer su música.</p>
      </header>

      <ListaArtistas
        artistas={artistas}
        generosPorId={generos}
        cargando={cargando}
        error={error}
        onReintentar={reintentar}
        vacio={SIN_ARTISTAS}
      />
    </section>
  )
}