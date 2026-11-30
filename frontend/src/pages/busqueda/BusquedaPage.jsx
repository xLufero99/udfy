import { useSearchParams } from 'react-router-dom'
import { ListaArtistas } from '../../components/artista/ListaArtistas.jsx'
import { BarraBusqueda } from '../../components/busqueda/BarraBusqueda.jsx'
import { ChipsGeneros } from '../../components/generos/ChipsGeneros.jsx'
import { EmptyState, ErrorState, SkeletonCards } from '../../components/ui'
import { useConsulta } from '../../hooks/useConsulta.js'
import { listarArtistas } from '../../services/artistas.js'
import { listarGeneros } from '../../services/generos.js'
import './busqueda.css'

/** Minúsculas y sin tildes, para que "Perú" coincida con "peru". */
function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/**
 * D10 · Resultados de búsqueda (/buscar?q=texto). Cualquier rol con sesión.
 * El backend no tiene endpoint de búsqueda: se piden los artistas y géneros
 * (ya existentes) y se filtran en el navegador por nombre, país o género.
 */
export default function BusquedaPage() {
  const [params] = useSearchParams()
  const consulta = (params.get('q') ?? '').trim()

  const artistasQ = useConsulta(listarArtistas, 'busqueda-artistas')
  const generosQ = useConsulta(listarGeneros, 'busqueda-generos')

  const cargando = artistasQ.cargando || generosQ.cargando
  const error = artistasQ.error ?? generosQ.error
  const reintentar = () => {
    if (artistasQ.error) artistasQ.reintentar()
    if (generosQ.error) generosQ.reintentar()
  }

  const artistas = Array.isArray(artistasQ.datos) ? artistasQ.datos : []
  const generos = Array.isArray(generosQ.datos) ? generosQ.datos : []
  const generosPorId = new Map(generos.map((g) => [g.idGenero, g.nombre]))

  const aguja = normalizar(consulta)
  const generosEncontrados = aguja
    ? generos.filter((g) => normalizar(g.nombre).includes(aguja))
    : []
  const artistasEncontrados = aguja
    ? artistas
        .filter((a) =>
          [a.nombre, a.pais, generosPorId.get(a.idGenero)].some((campo) =>
            normalizar(campo).includes(aguja),
          ),
        )
        .toSorted((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    : []

  let contenido
  if (!consulta) {
    contenido = (
      <EmptyState
        icon="🔎"
        title="Escribe algo para buscar"
        message="Puedes buscar por nombre de artista, país o género."
      />
    )
  } else if (cargando) {
    contenido = <SkeletonCards count={6} label="Buscando…" />
  } else if (error) {
    contenido = <ErrorState error={error} onRetry={reintentar} />
  } else if (generosEncontrados.length === 0 && artistasEncontrados.length === 0) {
    contenido = (
      <EmptyState
        icon="🙈"
        title={`Sin resultados para "${consulta}"`}
        message="Revisa la ortografía o prueba con otra palabra."
      />
    )
  } else {
    contenido = (
      <>
        {generosEncontrados.length > 0 && (
          <section className="bus-bloque" aria-labelledby="bus-generos">
            <h2 id="bus-generos">Géneros ({generosEncontrados.length})</h2>
            <ChipsGeneros generos={generosEncontrados} />
          </section>
        )}
        {artistasEncontrados.length > 0 && (
          <section className="bus-bloque" aria-labelledby="bus-artistas">
            <h2 id="bus-artistas">Artistas ({artistasEncontrados.length})</h2>
            <ListaArtistas artistas={artistasEncontrados} generosPorId={generosPorId} />
          </section>
        )}
      </>
    )
  }

  return (
    <section className="bus-page">
      <header className="bus-cabecera">
        <h1>Buscar</h1>
        <BarraBusqueda key={consulta} valorInicial={consulta} />
      </header>
      <div aria-live="polite">{contenido}</div>
    </section>
  )
}