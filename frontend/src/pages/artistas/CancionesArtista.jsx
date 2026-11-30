import { useState } from 'react'
import { ListaCanciones } from '../../components/cancion/ListaCanciones.jsx'
import { Pagination } from '../../components/ui'
import { useConsulta } from '../../hooks/useConsulta.js'
import { cancionesPorArtista } from '../../services/canciones.js'

const POR_PAGINA = 12
const SIN_CANCIONES = {
  title: 'Aún no hay canciones',
  message: 'Este artista todavía no ha publicado música.',
}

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

      <ListaCanciones
        canciones={canciones}
        cargando={cargando}
        error={error}
        onReintentar={reintentar}
        vacio={SIN_CANCIONES}
      >
        <Pagination page={datos} onPageChange={setPagina} />
      </ListaCanciones>
    </section>
  )
}