import { useEffect, useState } from 'react'
import { GraficaBarras, GraficaColumnas } from '../../components/reportes/Graficas.jsx'
import { AsyncContent, EmptyState, Pagination, SkeletonCards, SkeletonList } from '../../components/ui'
import {
  reporteMinutosPorGenero,
  reporteMinutosPorOyente,
  reporteReproduccionesPorCancion,
  reporteReproduccionesPorMes,
  reporteUsuariosPorAnio,
} from '../../services/reportes.js'
import { formatearNumero } from '../../utils/format.js'
import './dashboard.css'

const PAGE_SIZE = 10
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const minutos = (valor) => `${formatearNumero(Number(valor).toFixed(2))} min`

function etiquetaMes(mes) {
  const [anio, numero] = String(mes).split('-')
  const indice = Number(numero) - 1
  return MESES[indice] ? `${MESES[indice]} ${String(anio).slice(2)}` : mes
}

function contenidoDe(datos) {
  return datos?.content ?? []
}

function SeccionReporte({ titulo, descripcion, amplia = false, cargando, error, vacio, onRetry, skeleton, children }) {
  return (
    <section className={`rpt-seccion${amplia ? ' rpt-seccion--amplia' : ''}`} aria-label={titulo}>
      <h2>{titulo}</h2>
      <p className="rpt-descripcion">{descripcion}</p>
      <AsyncContent loading={cargando} error={error} isEmpty={vacio} onRetry={onRetry} skeleton={skeleton}>
        {children}
      </AsyncContent>
    </section>
  )
}

function useCarga() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)
  return { datos, error, recargas, setDatos, setError, reintentar: () => setRecargas((n) => n + 1) }
}

/**
 * N9 · Dashboard del analista: los cinco reportes del backend.
 * Ruta: /reportes, roles ANALISTA y ADMIN. Gráficas en CSS puro
 * (components/reportes/Graficas); las secciones paginadas leen
 * Page.content con los parámetros page/size de la guía.
 */
export default function DashboardReportesPage() {
  const {
    datos: datosMes,
    error: errorMes,
    recargas: recargasMes,
    setDatos: setDatosMes,
    setError: setErrorMes,
    reintentar: reintentarMes,
  } = useCarga()

  const {
    datos: datosAnio,
    error: errorAnio,
    recargas: recargasAnio,
    setDatos: setDatosAnio,
    setError: setErrorAnio,
    reintentar: reintentarAnio,
  } = useCarga()

  const {
    datos: datosCancion,
    error: errorCancion,
    recargas: recargasCancion,
    setDatos: setDatosCancion,
    setError: setErrorCancion,
    reintentar: reintentarCancion,
  } = useCarga()

  const {
    datos: datosOyente,
    error: errorOyente,
    recargas: recargasOyente,
    setDatos: setDatosOyente,
    setError: setErrorOyente,
    reintentar: reintentarOyente,
  } = useCarga()

  const {
    datos: datosGenero,
    error: errorGenero,
    recargas: recargasGenero,
    setDatos: setDatosGenero,
    setError: setErrorGenero,
    reintentar: reintentarGenero,
  } = useCarga()

  const [paginaCancion, setPaginaCancion] = useState(0)
  const [paginaOyente, setPaginaOyente] = useState(0)
  const [paginaGenero, setPaginaGenero] = useState(0)

  useEffect(() => {
    let activo = true
    reporteReproduccionesPorMes(24)
      .then((datos) => {
        if (!activo) return
        setDatosMes(datos)
        setErrorMes(null)
      })
      .catch((error) => {
        if (!activo) return
        setErrorMes(error)
        setDatosMes(null)
      })
    return () => {
      activo = false
    }
  }, [recargasMes, setDatosMes, setErrorMes])

  useEffect(() => {
    let activo = true
    reporteUsuariosPorAnio(24)
      .then((datos) => {
        if (!activo) return
        setDatosAnio(datos)
        setErrorAnio(null)
      })
      .catch((error) => {
        if (!activo) return
        setErrorAnio(error)
        setDatosAnio(null)
      })
    return () => {
      activo = false
    }
  }, [recargasAnio, setDatosAnio, setErrorAnio])

  useEffect(() => {
    let activo = true
    reporteReproduccionesPorCancion(paginaCancion, PAGE_SIZE)
      .then((datos) => {
        if (!activo) return
        setDatosCancion(datos)
        setErrorCancion(null)
      })
      .catch((error) => {
        if (!activo) return
        setErrorCancion(error)
        setDatosCancion(null)
      })
    return () => {
      activo = false
    }
  }, [paginaCancion, recargasCancion, setDatosCancion, setErrorCancion])

  useEffect(() => {
    let activo = true
    reporteMinutosPorOyente(paginaOyente, PAGE_SIZE)
      .then((datos) => {
        if (!activo) return
        setDatosOyente(datos)
        setErrorOyente(null)
      })
      .catch((error) => {
        if (!activo) return
        setErrorOyente(error)
        setDatosOyente(null)
      })
    return () => {
      activo = false
    }
  }, [paginaOyente, recargasOyente, setDatosOyente, setErrorOyente])

  useEffect(() => {
    let activo = true
    reporteMinutosPorGenero(paginaGenero, PAGE_SIZE)
      .then((datos) => {
        if (!activo) return
        setDatosGenero(datos)
        setErrorGenero(null)
      })
      .catch((error) => {
        if (!activo) return
        setErrorGenero(error)
        setDatosGenero(null)
      })
    return () => {
      activo = false
    }
  }, [paginaGenero, recargasGenero, setDatosGenero, setErrorGenero])

  function cambiarPagina(paginaActual, setPagina, reintentar) {
    return (p) => {
      if (p === paginaActual) reintentar()
      else setPagina(p)
    }
  }

  return (
    <main className="rpt-page">
      <header className="rpt-cabecera">
        <h1>Reportes</h1>
        <p>
          Cinco reportes del uso de la plataforma. Los reportes por mes y por año agrupan sus fechas
          en la zona America/Bogota.
        </p>
      </header>

      <div className="rpt-rejilla">
        <SeccionReporte
          titulo="Reproducciones por mes"
          empty={<EmptyState title="Sin datos" message="Cuando haya reproducciones registradas, verás la serie mensual aquí." />}
          descripcion="Últimos 24 meses."
          amplia
          cargando={datosMes === null && !errorMes}
          error={errorMes}
          vacio={(datosMes ?? []).length === 0}
          onRetry={reintentarMes}
          skeleton={<SkeletonCards count={4} label="Cargando reproducciones por mes…" />}
        >
          <GraficaColumnas
            datos={(datosMes ?? []).map((fila) => ({
              etiqueta: etiquetaMes(fila.mes),
              valor: fila.totalReproducciones,
            }))}
            formatoValor={formatearNumero}
            ariaLabel="Total de reproducciones por mes"
          />
        </SeccionReporte>

        <SeccionReporte
          titulo="Usuarios por año"
          empty={<EmptyState title="Sin datos" message="Cuando haya cuentas registradas, verás la serie anual aquí." />}
          descripcion="Últimos 24 años."
          cargando={datosAnio === null && !errorAnio}
          error={errorAnio}
          vacio={(datosAnio ?? []).length === 0}
          onRetry={reintentarAnio}
          skeleton={<SkeletonCards count={4} label="Cargando usuarios por año…" />}
        >
          <GraficaColumnas
            datos={(datosAnio ?? []).map((fila) => ({
              etiqueta: String(fila.anio),
              valor: fila.totalUsuarios,
            }))}
            formatoValor={formatearNumero}
            ariaLabel="Total de usuarios por año de registro"
          />
        </SeccionReporte>

        <SeccionReporte
          titulo="Reproducciones por canción"
          empty={<EmptyState title="Sin datos" message="Aún no hay reproducciones por canción." />}
          descripcion="Las canciones más reproducidas."
          amplia
          cargando={datosCancion === null && !errorCancion}
          error={errorCancion}
          vacio={contenidoDe(datosCancion).length === 0}
          onRetry={reintentarCancion}
          skeleton={<SkeletonList rows={5} avatar={false} label="Cargando reproducciones por canción…" />}
        >
          <GraficaBarras
            datos={contenidoDe(datosCancion).map((fila) => ({
              id: fila.idCancion,
              etiqueta: `${fila.titulo} — ${fila.nombreArtista}`,
              valor: fila.totalReproducciones,
            }))}
            formatoValor={formatearNumero}
            ariaLabel="Total de reproducciones por canción"
          />
          <Pagination
            page={datosCancion}
            onPageChange={cambiarPagina(paginaCancion, setPaginaCancion, reintentarCancion)}
          />
        </SeccionReporte>

        <SeccionReporte
          titulo="Minutos por oyente"
          empty={<EmptyState title="Sin datos" message="Aún no hay minutos registrados por oyente." />}
          descripcion="Quiénes más escuchan."
          cargando={datosOyente === null && !errorOyente}
          error={errorOyente}
          vacio={contenidoDe(datosOyente).length === 0}
          onRetry={reintentarOyente}
          skeleton={<SkeletonList rows={5} avatar={false} label="Cargando minutos por oyente…" />}
        >
          <GraficaBarras
            datos={contenidoDe(datosOyente).map((fila) => ({
              id: fila.idUsuario,
              etiqueta: fila.nombre,
              valor: fila.totalMinutos,
            }))}
            formatoValor={minutos}
            ariaLabel="Total de minutos por oyente"
          />
          <Pagination
            page={datosOyente}
            onPageChange={cambiarPagina(paginaOyente, setPaginaOyente, reintentarOyente)}
          />
        </SeccionReporte>

        <SeccionReporte
          titulo="Minutos por género"
          empty={<EmptyState title="Sin datos" message="Aún no hay minutos registrados por género." />}
          descripcion="Dónde se concentra la escucha."
          cargando={datosGenero === null && !errorGenero}
          error={errorGenero}
          vacio={contenidoDe(datosGenero).length === 0}
          onRetry={reintentarGenero}
          skeleton={<SkeletonList rows={5} avatar={false} label="Cargando minutos por género…" />}
        >
          <GraficaBarras
            datos={contenidoDe(datosGenero).map((fila) => ({
              id: fila.idGenero,
              etiqueta: fila.nombre,
              valor: fila.totalMinutos,
            }))}
            formatoValor={minutos}
            ariaLabel="Total de minutos por género"
          />
          <Pagination
            page={datosGenero}
            onPageChange={cambiarPagina(paginaGenero, setPaginaGenero, reintentarGenero)}
          />
        </SeccionReporte>
      </div>
    </main>
  )
}
