import { useEffect, useState } from 'react'
import {
  AsyncContent,
  ConfirmDialog,
  EmptyState,
  getErrorMessage,
  Pagination,
  SkeletonList,
  useToast,
} from '../../components/ui'
import { cambiarRol, crearCuenta, listarCuentas, mensajeErrorCuenta, ROLES_GESTIONABLES } from '../../services/cuentas.js'
import { leerClaims } from '../../services/http.js'
import './admin.css'

const PAGE_SIZE = 20
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FORM_VACIO = { email: '', password: '', rol: 'ANALISTA' }

function formatearFecha(iso) {
  if (!iso) return ''
  const fecha = new Date(iso)
  return Number.isNaN(fecha.getTime()) ? '' : fecha.toLocaleDateString('es-CO', { dateStyle: 'medium' })
}

function validar(form) {
  const errores = {}
  if (!form.email.trim()) errores.email = 'Escribe un correo.'
  else if (!EMAIL_RE.test(form.email.trim())) errores.email = 'El correo no es válido.'
  if (!form.password) errores.password = 'Escribe una contraseña.'
  else if (form.password.length < 8) errores.password = 'Mínimo 8 caracteres.'
  if (!ROLES_GESTIONABLES.includes(form.rol)) errores.rol = 'Elige ANALISTA o ADMIN.'
  return errores
}

/**
 * A8 · Admin: tabla de cuentas, crear cuentas ANALISTA/ADMIN y cambiar su rol.
 * Ruta sugerida (N3): /cuentas, solo rol ADMIN.
 */
export default function AdminCuentasPage() {
  const toast = useToast()
  const idCuentaActual = Number(leerClaims()?.sub) || null

  const [pageData, setPageData] = useState(null)
  const [pagina, setPagina] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)

  const [form, setForm] = useState(FORM_VACIO)
  const [erroresForm, setErroresForm] = useState({})
  const [verPassword, setVerPassword] = useState(false)
  const [creando, setCreando] = useState(false)

  const [cambio, setCambio] = useState(null) // { cuenta, nuevoRol }
  const [cambiando, setCambiando] = useState(false)
  const [errorCambio, setErrorCambio] = useState('')

  useEffect(() => {
    let activo = true
    listarCuentas(pagina, PAGE_SIZE)
      .then((data) => {
        if (!activo) return
        setPageData(data)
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
  }, [pagina, recargas])

  function recargar(nuevaPagina = pagina) {
    setLoading(true)
    setError(null)
    if (nuevaPagina === pagina) setRecargas((n) => n + 1)
    else setPagina(nuevaPagina)
  }

  function actualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
    if (erroresForm[campo]) setErroresForm((e) => ({ ...e, [campo]: undefined }))
  }

  async function onCrear(event) {
    event.preventDefault()
    const errores = validar(form)
    setErroresForm(errores)
    if (Object.keys(errores).length) return

    setCreando(true)
    try {
      const res = await crearCuenta({ email: form.email.trim().toLowerCase(), password: form.password, rol: form.rol })
      toast.success(`Cuenta ${form.rol} creada (#${res?.idCuenta ?? '?'})`)
      setForm(FORM_VACIO)
      setVerPassword(false)
      // Las cuentas se ordenan por id ascendente: la nueva queda en la última página.
      const total = (pageData?.totalElements ?? 0) + 1
      recargar(Math.max(0, Math.ceil(total / PAGE_SIZE) - 1))
    } catch (err) {
      toast.error(mensajeErrorCuenta(err))
    } finally {
      setCreando(false)
    }
  }

  async function confirmarCambio() {
    const { cuenta, nuevoRol } = cambio
    setCambiando(true)
    try {
      const actualizada = await cambiarRol(cuenta.idCuenta, nuevoRol)
      setPageData((data) => ({
        ...data,
        content: data.content.map((c) => (c.idCuenta === actualizada.idCuenta ? actualizada : c)),
      }))
      setCambio(null)
      toast.success(`${cuenta.email} ahora es ${actualizada.rol}`)
    } catch (err) {
      setErrorCambio(getErrorMessage(mensajeErrorCuenta(err)))
    } finally {
      setCambiando(false)
    }
  }

  const cuentas = pageData?.content ?? []

  return (
    <main className="adm-page">
      <header className="adm-header">
        <h1>Cuentas</h1>
        <p>Crea cuentas de analistas y administradores y cambia su rol.</p>
      </header>

      <section className="adm-panel" aria-labelledby="nueva-cuenta-titulo">
        <h2 id="nueva-cuenta-titulo">Nueva cuenta</h2>
        <p className="adm-hint">Los oyentes y artistas se registran solos; aquí solo se crean ANALISTA o ADMIN.</p>
        <form className="adm-form adm-form--labeled" onSubmit={onCrear} noValidate>
          <div className="adm-field">
            <label className="adm-label" htmlFor="cuenta-email">
              Correo
            </label>
            <input
              id="cuenta-email"
              type="email"
              className="adm-input"
              value={form.email}
              autoComplete="off"
              placeholder="nombre@ud.edu.co"
              aria-invalid={erroresForm.email ? 'true' : undefined}
              aria-describedby={erroresForm.email ? 'cuenta-email-error' : undefined}
              onChange={(e) => actualizarCampo('email', e.target.value)}
              disabled={creando}
            />
            {erroresForm.email && (
              <p id="cuenta-email-error" className="adm-field-error">
                {erroresForm.email}
              </p>
            )}
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="cuenta-password">
              Contraseña
            </label>
            <div className="adm-input-group">
              <input
                id="cuenta-password"
                type={verPassword ? 'text' : 'password'}
                className="adm-input"
                value={form.password}
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres"
                aria-invalid={erroresForm.password ? 'true' : undefined}
                aria-describedby={erroresForm.password ? 'cuenta-password-error' : undefined}
                onChange={(e) => actualizarCampo('password', e.target.value)}
                disabled={creando}
              />
              <button
                type="button"
                className="ui-btn adm-input-group__btn"
                onClick={() => setVerPassword((v) => !v)}
                aria-pressed={verPassword}
                aria-label={verPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              >
                {verPassword ? 'Ocultar' : 'Ver'}
              </button>
            </div>
            {erroresForm.password && (
              <p id="cuenta-password-error" className="adm-field-error">
                {erroresForm.password}
              </p>
            )}
          </div>

          <div className="adm-field adm-field--narrow">
            <label className="adm-label" htmlFor="cuenta-rol">
              Rol
            </label>
            <select
              id="cuenta-rol"
              className="adm-input"
              value={form.rol}
              onChange={(e) => actualizarCampo('rol', e.target.value)}
              disabled={creando}
            >
              {ROLES_GESTIONABLES.map((rol) => (
                <option key={rol} value={rol}>
                  {rol}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="ui-btn ui-btn--primary" disabled={creando}>
            {creando ? 'Creando…' : 'Crear cuenta'}
          </button>
        </form>
      </section>

      <section className="adm-panel" aria-labelledby="lista-cuentas-titulo">
        <div className="adm-toolbar">
          <h2 id="lista-cuentas-titulo">Todas las cuentas</h2>
          {!loading && !error && pageData && <span className="adm-count">{pageData.totalElements} en total</span>}
        </div>

        <AsyncContent
          loading={loading}
          error={error}
          isEmpty={cuentas.length === 0}
          onRetry={() => recargar()}
          skeleton={<SkeletonList rows={6} avatar={false} label="Cargando cuentas…" />}
          empty={<EmptyState icon="👤" title="No hay cuentas" message="Crea la primera con el formulario de arriba." />}
        >
          <ul className="adm-list">
            {cuentas.map((cuenta) => {
              const esPropia = cuenta.idCuenta === idCuentaActual
              const gestionable = ROLES_GESTIONABLES.includes(cuenta.rol)
              const otroRol = cuenta.rol === 'ADMIN' ? 'ANALISTA' : 'ADMIN'
              return (
                <li key={cuenta.idCuenta} className="adm-row">
                  <span className="adm-row__id">#{cuenta.idCuenta}</span>
                  <div className="adm-row__name">
                    <div>
                      {cuenta.email}
                      {esPropia && <span className="adm-tag"> (tú)</span>}
                    </div>
                    <div className="adm-row__meta">
                      <span className={`adm-badge adm-badge--${cuenta.rol.toLowerCase()}`}>{cuenta.rol}</span>
                      {cuenta.fechaCreacion && <> · Creada el {formatearFecha(cuenta.fechaCreacion)}</>}
                    </div>
                  </div>
                  <div className="adm-row__actions">
                    {gestionable && !esPropia ? (
                      <button
                        type="button"
                        className="ui-btn"
                        onClick={() => {
                          setCambio({ cuenta, nuevoRol: otroRol })
                          setErrorCambio('')
                        }}
                        aria-label={`Cambiar a ${otroRol} la cuenta ${cuenta.email}`}
                      >
                        Cambiar a {otroRol}
                      </button>
                    ) : (
                      <span className="adm-muted">
                        {esPropia ? 'No puedes cambiar tu rol' : 'Rol no editable'}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          <Pagination page={pageData} onPageChange={(p) => recargar(p)} disabled={loading} />
        </AsyncContent>
      </section>

      <ConfirmDialog
        open={cambio !== null}
        title="¿Cambiar rol?"
        confirmLabel={`Sí, cambiar a ${cambio?.nuevoRol ?? ''}`}
        loading={cambiando}
        error={errorCambio}
        onConfirm={confirmarCambio}
        onCancel={() => setCambio(null)}
      >
        <p>
          <strong>{cambio?.cuenta.email}</strong> pasará de <strong>{cambio?.cuenta.rol}</strong> a{' '}
          <strong>{cambio?.nuevoRol}</strong>.
        </p>
        {cambio?.nuevoRol === 'ADMIN' ? (
          <p>Podrá gestionar cuentas, géneros y artistas.</p>
        ) : (
          <p>Perderá el acceso a la administración; solo podrá ver reportes.</p>
        )}
      </ConfirmDialog>
    </main>
  )
}
