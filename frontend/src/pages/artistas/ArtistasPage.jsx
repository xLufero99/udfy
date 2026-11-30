import { TarjetaArtista } from '../../components/artista/TarjetaArtista.jsx'
import { AsyncContent, EmptyState, SkeletonCards } from '../../components/ui'
import { useConsulta } from '../../hooks/useConsulta.js'
import { listarArtistas } from '../../services/artistas.js'
import { useGenerosPorId } from './useGenerosPorId.js'
import './artistas.css'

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

      <AsyncContent
        loading={cargando}
        error={error}
        isEmpty={artistas.length === 0}
        onRetry={reintentar}
        skeleton={<SkeletonCards count={6} label="Cargando artistas…" />}
        empty={
          <EmptyState
            icon="🎤"
            title="Todavía no hay artistas"
            message="Cuando se registren, aparecerán aquí."
          />
        }
      >
        <ul className="art-rejilla">
          {artistas.map((artista) => (
            <li key={artista.idArtista}>
              <TarjetaArtista artista={artista} genero={generos.get(artista.idGenero)} />
            </li>
          ))}
        </ul>
      </AsyncContent>
    </section>
  )
}