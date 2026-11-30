import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AsyncContent, ErrorState, SkeletonText, useToast } from '../../components/ui'
import { crearCancion, mensajeErrorCancion } from '../../services/canciones.js'
import { listarGeneros } from '../../services/generos.js'
import { leerClaims } from '../../services/http.js'
import { ROUTES } from '../../rutas.js'
import { miniaturaYoutube } from '../../utils/format.js'
import CancionForm from './CancionForm.jsx'
import '../admin/admin.css'
import './artista.css'

/**
 * A4 · Formulario para crear canción con link de YouTube.
 * Ruta sugerida (N3): /cancion/nueva, solo rol ARTISTA.
 */
export default function CrearCancionPage() {
  const toast = useToast()
  const esArtista = leerClaims()?.id_artista != null

  const [generos, setGeneros] = useState([])
  const [loading, setLoading] = useState(esArtista)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)
  const [ultimaCreada, setUltimaCreada] = useState(null)

  useEffect(() => {
    if (!esArtista) return undefined
    let activo = true
    listarGeneros()
      .then((data) => {
        if (!activo) return
        setGeneros(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (!activo) return
        setError(err)
        setLoading(false)
      })
    return () => {
      activo = false
    }
  }, [esArtista, recargas])

  if (!esArtista) {
    return (
      <main className="adm-page">
        <ErrorState title="Solo para artistas" error="Inicia sesión con una cuenta de artista para subir canciones." />
      </main>
    )
  }

  async function onCrear(body) {
    try {
      const creada = await crearCancion(body)
      setUltimaCreada(creada)
      toast.success(`"${creada.titulo}" se publicó`)
      return true // limpia el formulario para crear otra
    } catch (err) {
      toast.error(mensajeErrorCancion(err))
      return false
    }
  }

  return (
    <main className="adm-page">
      <header className="adm-header">
        <h1>Nueva canción</h1>
        <p>Publica una canción enlazando su video de YouTube.</p>
      </header>

      {ultimaCreada && (
        <div className="art-preview" role="status">
          <img src={miniaturaYoutube(ultimaCreada.youtubeId)} alt="" className="art-preview__img" />
          <div>
            <p className="adm-label">“{ultimaCreada.titulo}” ya está en el catálogo.</p>
            <p className="adm-muted">
              Puedes crear otra o <Link to={ROUTES.misCanciones}>ver tus canciones</Link>.
            </p>
          </div>
        </div>
      )}

      <AsyncContent
        loading={loading}
        error={error}
        onRetry={() => {
          setLoading(true)
          setError(null)
          setRecargas((n) => n + 1)
        }}
        skeleton={
          <div className="adm-panel">
            <SkeletonText lines={7} label="Cargando formulario…" />
          </div>
        }
      >
        {generos.length === 0 ? (
          <ErrorState
            title="No hay géneros"
            error="Un administrador debe crear al menos un género antes de publicar canciones."
          />
        ) : (
          <CancionForm idForm="nueva-cancion" generos={generos} submitLabel="Publicar canción" enviandoLabel="Publicando…" onSubmit={onCrear} />
        )}
      </AsyncContent>
    </main>
  )
}
