import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/authContext.js'
import { BarraBusqueda } from '../../components/busqueda/BarraBusqueda.jsx'
import { ROUTES } from '../../rutas.js'
import { VistaPreviaPublica } from '../../components/vistaprevia/VistaPreviaPublica.jsx'
import './landing.css'

const BENEFICIOS = [
  {
    icono: '🎧',
    titulo: 'Escucha',
    texto: 'Reproduce canciones con el reproductor oficial de YouTube y arma tu cola.',
  },
  {
    icono: '🎤',
    titulo: 'Descubre',
    texto: 'Explora artistas y géneros, y recibe recomendaciones según lo que escuchas.',
  },
  {
    icono: '📈',
    titulo: 'Comparte tu música',
    texto: 'Si eres artista, publica tus canciones y mira cuáles son las más escuchadas.',
  },
]

/**
 * D10 · Landing de bienvenida y barra de búsqueda.
 * Es la portada de "/" para visitantes y para los roles que no son OYENTE
 * (el oyente ve sus recomendaciones, N7).
 */
export default function LandingPage() {
  const { autenticado } = useAuth()

  return (
    <div className="lnd-page">
      <section className="lnd-hero" aria-labelledby="lnd-titulo">
        <h1 id="lnd-titulo">Bienvenido a UDfy</h1>
        <p>
          Plataforma de streaming musical de la Universidad Distrital. Escucha, descubre artistas
          y comparte tu música.
        </p>

        <BarraBusqueda />
        {!autenticado && (
          <p className="lnd-nota">Inicia sesión para explorar el catálogo y ver los resultados.</p>
        )}

        <div className="lnd-acciones">
          {autenticado ? (
            <>
              <Link className="ui-btn ui-btn--primary" to={ROUTES.generos}>
                Explorar géneros
              </Link>
              <Link className="ui-btn" to={ROUTES.artistas}>
                Explorar artistas
              </Link>
            </>
          ) : (
            <>
              <Link className="ui-btn ui-btn--primary" to={ROUTES.login}>
                Iniciar sesión
              </Link>
              <Link className="ui-btn" to={ROUTES.registroOyente}>
                Crear cuenta de oyente
              </Link>
              <Link className="ui-btn" to={ROUTES.registroArtista}>
                Soy artista
              </Link>
            </>
          )}
        </div>
      </section>

      {!autenticado && <VistaPreviaPublica />}

      <section className="lnd-beneficios" aria-label="Qué puedes hacer en UDfy">
        <ul>
          {BENEFICIOS.map(({ icono, titulo, texto }) => (
            <li key={titulo} className="lnd-beneficio">
              <span className="lnd-beneficio__icono" aria-hidden="true">
                {icono}
              </span>
              <h2>{titulo}</h2>
              <p>{texto}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}