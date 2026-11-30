import { useState } from 'react'
import { TarjetaCancion } from '../../components/cancion/TarjetaCancion.jsx'
import { AsyncContent, EmptyState, Pagination, SkeletonCards } from '../../components/ui'
import { useConsulta } from '../../hooks/useConsulta.js'
import { cancionesPorGenero } from '../../services/canciones.js'

const POR_PAGINA = 12

/**
 * Canciones de un género con paginación (GET /api/canciones/genero/{id}).
 * Conviene montarlo con key={idGenero} para que al cambiar de género vuelva a la página 1.
 */
export default function CancionesGenero({ idGenero, nombre }) {
  const [pagina, setPagina] = useState(0)
  const { cargando, datos, error, reintentar } = useConsulta(
    () => cancionesPorGenero(idGenero, pagina, POR_PAGINA),
    `genero-${idGenero}-${pagina}`,
  )
  const canciones = datos?.content ?? []

  return (
    <section className="gen-canciones" aria-labelledby="gen-titulo-canciones">
      <h2 id="gen-titulo-canciones">Canciones de {nombre}</h2>

      <AsyncContent
        loading={cargando}
        error={error}
        isEmpty={canciones.length === 0}
        onRetry={reintentar}
        skeleton={<SkeletonCards count={POR_PAGINA / 2} label="Cargando canciones…" />}
        empty={
          <EmptyState
            title={`Aún no hay canciones de ${nombre}`}
            message="Prueba con otro género; pronto habrá más música."
          />
        }
      >
        <p className="gen-total">
          {datos?.totalElements ?? canciones.length} canciones
        </p>
        <ul className="gen-rejilla">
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