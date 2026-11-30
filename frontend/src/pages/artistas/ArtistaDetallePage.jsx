import { Link, useParams } from 'react-router-dom'
import { AsyncContent, EmptyState, SkeletonText } from '../../components/ui'
import { useConsulta } from '../../hooks/useConsulta.js'
import { ROUTES } from '../../rutas.js'
import { obtenerArtista } from '../../services/artistas.js'
import { CancionesArtista } from './CancionesArtista.jsx'
import { useGenerosPorId } from './useGenerosPorId.js'
import './artistas.css'

const ID_VALIDO = /^[1-9]\d*$/

function esNoEncontrado(error) {
  return error?.status === 404 || error?.message === 'Artista no encontrado'
}

function ArtistaNoEncontrado() {
  return (
    <EmptyState
      icon="🔎"
      title="Artista no encontrado"
      message="Ese artista no existe o ya no está disponible."
    />
  )
}

function FichaArtista({ idArtista }) {
  const { cargando, datos: artista, error, reintentar } = useConsulta(
    () => obtenerArtista(idArtista),
    `artista-${idArtista}`,
  )
  const generos = useGenerosPorId()

  if (esNoEncontrado(error)) return <ArtistaNoEncontrado />

  return (
    <AsyncContent
      loading={cargando}
      error={error}
      isEmpty={!artista}
      onRetry={reintentar}
      skeleton={<SkeletonText lines={4} label="Cargando artista…" />}
      empty={<ArtistaNoEncontrado />}
    >
      {artista && (
        <>
          <header className="art-ficha">
            <h1>{artista.nombre}</h1>
            <dl className="art-datos">
              <div>
                <dt>País</dt>
                <dd>{artista.pais}</dd>
              </div>
              <div>
                <dt>Edad</dt>
                <dd>{artista.edad} años</dd>
              </div>
              {generos.has(artista.idGenero) && (
                <div>
                  <dt>Género</dt>
                  <dd>{generos.get(artista.idGenero)}</dd>
                </div>
              )}
            </dl>
          </header>
          <CancionesArtista idArtista={artista.idArtista} />
        </>
      )}
    </AsyncContent>
  )
}

/** D8 · Detalle de un artista (GET /api/artistas/{id}) y sus canciones. */
export default function ArtistaDetallePage() {
  const { idArtista } = useParams()

  return (
    <section className="art-page">
      <Link className="art-volver" to={ROUTES.artistas}>
        <span aria-hidden="true">←</span> Todos los artistas
      </Link>

      {ID_VALIDO.test(idArtista) ? (
        <FichaArtista key={idArtista} idArtista={Number(idArtista)} />
      ) : (
        <ArtistaNoEncontrado />
      )}
    </section>
  )
}