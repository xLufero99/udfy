import { useState } from 'react'
import { TarjetaCancion } from '../../components/cancion/TarjetaCancion.jsx'
import { AsyncContent, EmptyState, Pagination, SkeletonCards } from '../../components/ui'
import { useConsulta } from '../../hooks/useConsulta.js'
import { cancionesPorArtista } from '../../services/canciones.js'

const POR_PAGINA = 12

/** Canciones de un artista con paginación (GET /api/canciones/artista/{idArtista}). */
export function CancionesArtista({ idArtista }) {
  const [pagina, setPagina] = useState(0)
  const { cargando, datos, error, reintentar } = useConsulta(
    () => cancionesPorArtista(idArtista, pagina, POR_PAGINA),
    `artista-${idArtista}-canciones-${pagina}`,
  )
  const canciones = datos?.content ?? []

  return (
    <section className="art-canciones" aria-labelledby="art-titulo-canciones">
      <h2 id="art-titulo-canciones">Canciones</h2>

      <AsyncContent
        loading={cargando}
        error={error}
        isEmpty={canciones.length === 0}
        onRetry={reintentar}
        skeleton={<SkeletonCards count={6} label="Cargando canciones…" />}
        empty={
          <EmptyState
            title="Aún no hay canciones"
            message="Este artista todavía no ha publicado música."
          />
        }
      >
        <ul className="art-rejilla">
          {canciones.map((cancion) => (
            <li key={cancion.idCancion}>
              <TarjetaCancion cancion={cancion} />
            </li>
          ))}
        </ul>
        <Pagination page={datos} onPageChange={setPagina} />
      </AsyncContent>
    </section>
  )
}