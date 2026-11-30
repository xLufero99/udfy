import { Link, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/authContext.js'
import { ProtectedRoute } from './auth/ProtectedRoute.jsx'
import { ColaProvider } from './components/cola/ColaProvider.jsx'
import { Layout } from './components/Layout.jsx'
import { ROUTES } from './rutas.js'
import AdminArtistasPage from './pages/admin/AdminArtistasPage.jsx'
import AdminCuentasPage from './pages/admin/AdminCuentasPage.jsx'
import AdminGenerosPage from './pages/admin/AdminGenerosPage.jsx'
import ArtistaPerfilPage from './pages/artista/ArtistaPerfilPage.jsx'
import ArtistaTopCancionesPage from './pages/artista/ArtistaTopCancionesPage.jsx'
import CrearCancionPage from './pages/artista/CrearCancionPage.jsx'
import MisCancionesPage from './pages/artista/MisCancionesPage.jsx'
import InicioOyentePage from './pages/oyente/InicioOyentePage.jsx'
import HistorialPage from './pages/oyente/HistorialPage.jsx'
import PerfilOyentePage from './pages/oyente/PerfilOyentePage.jsx'
import DashboardReportesPage from './pages/analista/DashboardReportesPage.jsx'
import DiagnosticoHttpPage from './pages/diagnostico/DiagnosticoHttpPage.jsx'
import LoginPage from './pages/login/LoginPage.jsx'
import ReproductorPage from './pages/reproductor/ReproductorPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import SinPermisoPage from './pages/SinPermisoPage.jsx'
import DisenoPage from './pages/diseno/DisenoPage.jsx'
import RegistroOyentePage from './pages/registro/RegistroOyentePage.jsx'
import RegistroArtistaPage from './pages/registro/RegistroArtistaPage.jsx'
import GenerosPage from './pages/generos/GenerosPage.jsx'
import ArtistasPage from './pages/artistas/ArtistasPage.jsx'
import ArtistaDetallePage from './pages/artistas/ArtistaDetallePage.jsx'


function Inicio() {
  const { rol } = useAuth()
  return rol === 'OYENTE' ? <InicioOyentePage /> : <Portada />
}

function Portada() {
  return (
    <section className="shell-hero">
      <h1>UDfy</h1>
      <p>
        Plataforma de streaming musical de la Universidad Distrital. El frontend consume la API REST
        desplegada en Railway.
      </p>
      <div className="shell-hero__acciones">
        <Link className="ui-btn" to={ROUTES.diagnostico}>
          Ver el cliente HTTP
        </Link>
        <Link className="ui-btn" to={ROUTES.login}>
          Iniciar sesión
        </Link>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <ColaProvider>
    <Routes>
      <Route element={<Layout />}>
        <Route path={ROUTES.home} element={<Inicio />} />
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.diagnostico} element={<DiagnosticoHttpPage />} />
        <Route path={ROUTES.sinPermiso} element={<SinPermisoPage />} />
        <Route path={ROUTES.diseno} element={<DisenoPage />} />
        <Route path={ROUTES.registroOyente} element={<RegistroOyentePage />} />
        <Route path={ROUTES.registroArtista} element={<RegistroArtistaPage />} />
        

        <Route element={<ProtectedRoute />}>
          <Route path={ROUTES.reproductor} element={<ReproductorPage />} />
          <Route path={ROUTES.generos} element={<GenerosPage />} />
          <Route path={ROUTES.generoCanciones} element={<GenerosPage />} />
          <Route path={ROUTES.artistas} element={<ArtistasPage />} />
          <Route path={ROUTES.artistaDetalle} element={<ArtistaDetallePage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['OYENTE']} />}>
          <Route path={ROUTES.historial} element={<HistorialPage />} />
          <Route path={ROUTES.perfilOyente} element={<PerfilOyentePage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['ANALISTA', 'ADMIN']} />}>
          <Route path={ROUTES.reportes} element={<DashboardReportesPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['ARTISTA']} />}>
          <Route path={ROUTES.perfilArtista} element={<ArtistaPerfilPage />} />
          <Route path={ROUTES.topCanciones} element={<ArtistaTopCancionesPage />} />
          <Route path={ROUTES.nuevaCancion} element={<CrearCancionPage />} />
          <Route path={ROUTES.misCanciones} element={<MisCancionesPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path={ROUTES.generosAdmin} element={<AdminGenerosPage />} />
          <Route path={ROUTES.artistasAdmin} element={<AdminArtistasPage />} />
          <Route path={ROUTES.cuentas} element={<AdminCuentasPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </ColaProvider>
  )
}
