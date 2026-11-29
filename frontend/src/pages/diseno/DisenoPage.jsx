import { useState } from 'react'
import {
  AsyncContent,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Select,
  SkeletonCards,
  useToast,
} from '../../components/ui'
import './diseno.css'

// Cada color se muestra con su variable CSS: se usa como var(--nombre).
const COLORES = [
  { nombre: 'Página', variable: '--page', uso: 'Fondo de la app' },
  { nombre: 'Superficie', variable: '--bg', uso: 'Tarjetas, modales, botones' },
  { nombre: 'Título', variable: '--text-h', uso: 'Títulos y texto fuerte' },
  { nombre: 'Texto', variable: '--text', uso: 'Texto normal' },
  { nombre: 'Borde', variable: '--border', uso: 'Líneas y contornos' },
  { nombre: 'Acento', variable: '--accent', uso: 'Marca, botón principal, foco' },
  { nombre: 'Peligro', variable: '--danger', uso: 'Eliminar y errores' },
  { nombre: 'Éxito', variable: '--success', uso: 'Confirmaciones' },
  { nombre: 'Aviso', variable: '--warning', uso: 'Advertencias' },
]

const ESTADOS = [
  { id: 'cargando', etiqueta: 'Cargando' },
  { id: 'error', etiqueta: 'Error' },
  { id: 'vacio', etiqueta: 'Vacío' },
  { id: 'datos', etiqueta: 'Con datos' },
]

function Seccion({ titulo, descripcion, children }) {
  return (
    <section className="ds-seccion">
      <div>
        <h2>{titulo}</h2>
        {descripcion && <p>{descripcion}</p>}
      </div>
      {children}
    </section>
  )
}

/**
 * Catálogo visual del sistema de diseño (D1). Sirve para ver todas las piezas
 * juntas y como referencia al armar las demás pantallas. No llama a la API.
 */
export default function DisenoPage() {
  const toast = useToast()
  const [modal, setModal] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const [estado, setEstado] = useState('cargando')
  const [email, setEmail] = useState('')
  const [genero, setGenero] = useState('')
  const [cargandoBoton, setCargandoBoton] = useState(false)

  const emailInvalido = email !== '' && !email.includes('@') ? 'Escribe un email válido.' : ''

  function simularGuardado() {
    setCargandoBoton(true)
    setTimeout(() => {
      setCargandoBoton(false)
      toast.success('Cambios guardados')
    }, 1200)
  }

  return (
    <div className="ds-page">
      <header>
        <h1>Sistema de diseño</h1>
        <p>
          Colores, tipografías y componentes reutilizables de UDfy. Se adaptan a móvil, tablet y
          escritorio, y al modo claro u oscuro del sistema.
        </p>
      </header>

      <Seccion titulo="Colores" descripcion="Se usan con var(--nombre) en CSS. Definidos en src/index.css.">
        <ul className="ds-colores">
          {COLORES.map((c) => (
            <li key={c.variable} className="ds-color">
              <span className="ds-color__muestra" style={{ background: `var(${c.variable})` }} />
              <span className="ds-color__nombre">{c.nombre}</span>
              <code>{c.variable}</code>
              <span className="ds-color__uso">{c.uso}</span>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion
        titulo="Tipografía"
        descripcion="Títulos en Bricolage Grotesque; texto en Figtree."
      >
        <div className="ds-tipo">
          <h1>Título 1</h1>
          <h2>Título 2</h2>
          <h3>Título 3</h3>
          <p>
            Texto normal. Descubre artistas, géneros y canciones de la comunidad de la Universidad
            Distrital.
          </p>
          <p className="ds-pequeno">Texto pequeño para ayudas y metadatos.</p>
          <p>
            Código: <code>GET /api/generos</code>
          </p>
        </div>
      </Seccion>

      <Seccion titulo="Botones" descripcion="Variantes, deshabilitado y estado de carga.">
        <div className="ds-fila">
          <Button variant="primary">Principal</Button>
          <Button>Secundario</Button>
          <Button variant="danger">Peligro</Button>
          <Button variant="danger-outline">Peligro suave</Button>
          <Button disabled>Deshabilitado</Button>
          <Button variant="primary" loading={cargandoBoton} onClick={simularGuardado}>
            Guardar cambios
          </Button>
        </div>
      </Seccion>

      <Seccion titulo="Campos de formulario" descripcion="Con ayuda, error y deshabilitado.">
        <div className="ds-form">
          <Input
            label="Email"
            type="email"
            placeholder="nombre@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailInvalido}
            hint="Escribe algo sin @ para ver el error."
          />
          <Input label="Contraseña" type="password" hint="Mínimo 8 caracteres." />
          <Select label="Género" value={genero} onChange={(e) => setGenero(e.target.value)}>
            <option value="">Elige un género</option>
            <option value="1">Rock</option>
            <option value="2">Pop</option>
          </Select>
          <Input label="Campo deshabilitado" value="No editable" disabled readOnly />
        </div>
      </Seccion>

      <Seccion
        titulo="Modales y avisos"
        descripcion="Modal genérico, modal de confirmación y notificaciones."
      >
        <div className="ds-fila">
          <Button variant="primary" onClick={() => setModal(true)}>
            Abrir modal
          </Button>
          <Button variant="danger-outline" onClick={() => setConfirmar(true)}>
            Abrir confirmación
          </Button>
          <Button onClick={() => toast.info('Esto es un aviso informativo')}>Aviso</Button>
          <Button onClick={() => toast.error('Algo salió mal')}>Error</Button>
        </div>
        <Modal
          open={modal}
          title="Detalle de la canción"
          onClose={() => setModal(false)}
          actions={
            <Button variant="primary" onClick={() => setModal(false)}>
              Entendido
            </Button>
          }
        >
          <p>Un modal sirve para mostrar información o un formulario sin salir de la pantalla.</p>
        </Modal>
        <ConfirmDialog
          open={confirmar}
          title="¿Eliminar artista?"
          confirmLabel="Eliminar"
          danger
          onConfirm={() => setConfirmar(false)}
          onCancel={() => setConfirmar(false)}
        >
          Esta acción no se puede deshacer.
        </ConfirmDialog>
      </Seccion>

      <Seccion
        titulo="Estados de una pantalla"
        descripcion="Toda lista debe resolver cargando, error y vacío. Prueba cada uno."
      >
        <div className="ds-fila" role="group" aria-label="Estado a mostrar">
          {ESTADOS.map((e) => (
            <Button
              key={e.id}
              variant={estado === e.id ? 'primary' : 'secondary'}
              aria-pressed={estado === e.id}
              onClick={() => setEstado(e.id)}
            >
              {e.etiqueta}
            </Button>
          ))}
        </div>
        <AsyncContent
          loading={estado === 'cargando'}
          error={estado === 'error' ? 'No se pudo conectar con el servidor.' : null}
          isEmpty={estado === 'vacio'}
          onRetry={() => setEstado('cargando')}
          skeleton={<SkeletonCards count={3} />}
          empty={<EmptyState title="Sin canciones todavía" message="Cuando haya canciones, aparecerán aquí." />}
        >
          <ul className="ds-tarjetas">
            {['Noche', 'Amanecer', 'Rumbo'].map((t) => (
              <li key={t} className="ds-tarjeta">
                <h3>{t}</h3>
                <p>Banda UD · Rock</p>
              </li>
            ))}
          </ul>
        </AsyncContent>
      </Seccion>
    </div>
  )
}