# UDfy · Frontend

Frontend en React de **UDfy**, la plataforma de streaming musical de la Universidad Distrital.
Consume la API REST ya desplegada en Railway. El contrato completo del backend (endpoints, campos, errores y roles) está en [`guia_para_frontend.md`](./guia_para_frontend.md): **léela antes de tocar código**.

- **Producción:** https://udfy.pages.dev (Cloudflare Pages)
- **API:** https://udfy-production.up.railway.app/api · [Swagger](https://udfy-production.up.railway.app/swagger-ui/index.html)

## Stack

React 19 · Vite 8 · React Router 7 · Tailwind CSS 4 · Oxlint · Playwright + axe-core (E2E y accesibilidad) · JavaScript (sin TypeScript).

## Puesta en marcha

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=https://udfy-production.up.railway.app/api
npm run dev            # http://localhost:5173
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor local con recarga en caliente |
| `npm run lint` | Oxlint (debe quedar sin errores) |
| `npm run build` | Compila a `dist/` (lo mismo que hace Cloudflare) |
| `npm run preview` | Sirve `dist/` en local |
| `npm run test:e2e` | Pruebas E2E y de accesibilidad con Playwright (ver [Pruebas E2E](#pruebas-e2e-a10)) |
| `npm run test:e2e:ui` | Las mismas pruebas en la interfaz visual de Playwright |

`VITE_API_URL` debe terminar en `/api`; las rutas que se pasan al cliente empiezan por `/` (`/generos`, no `/api/generos`).

## Flujo de trabajo

1. Actualiza `main` y crea **una rama por issue** con el nombre del issue: `a6-admin-generos`, `n3-router`…
2. Antes de cada commit: `npm run lint` y `npm run build` sin errores. Antes del PR, `npm run test:e2e` en verde.
3. Abre el PR hacia `main` con **`Closes #N`** en la descripción (cierra el issue al hacer merge).
4. Al hacer **merge a `main`**, Cloudflare Pages despliega solo. Borra la rama después.

## Estructura

```text
src/
├── api.js                    # Cliente HTTP: API_BASE_URL, apiFetch, authFetch, ApiClientError
├── main.jsx                  # BrowserRouter > ToastProvider > AuthProvider > AuthInterceptor > ServerGate > App
├── rutas.js                  # Tabla central de rutas (ROUTES)
├── App.jsx                   # Árbol de rutas: públicas, protegidas por rol, 403 y 404
├── auth/
│   ├── token.js              # JWT en localStorage: getToken, setToken, clearToken, getSession
│   ├── interceptor.js        # Reglas de error: 401 → login; 400/403/409 → message del backend
│   ├── authContext.js        # Contexto + hook useAuth
│   └── AuthContext.jsx       # AuthProvider: sesión, login, logout y expiración de 2 h
├── hooks/                    # useConsulta, useRegistroReproducciones
├── components/
│   ├── Layout.jsx            # Navbar + Sidebar por rol + Footer, <Outlet/> y mini-player (D2)
│   ├── layout/               # Navbar, Sidebar, Footer, enlaces por rol y LimiteDeError (D2)
│   ├── tarjetas/ · cancion/ · artista/   # Tarjetas y listas reutilizables (D9)
│   ├── generos/              # Chips de géneros y canciones por género (D7)
│   ├── reportes/             # Gráficas en CSS del dashboard (N9)
│   ├── cola/                 # Cola de reproducción y mini-player fijo (N6)
│   ├── reproductor/          # ReproductorYouTube: iframe oficial + play/pausa/progreso/fin (N4)
│   ├── ui/                   # Componentes compartidos de UX (A1, A7)
│   ├── auth/                 # AuthInterceptor: conecta el interceptor con los toasts
│   └── server/               # ServerGate: despierta el backend antes de mostrar la app (A9)
├── services/                 # Una función por endpoint
│   ├── http.js               # authRequest (Bearer) y leerClaims (JWT)
│   ├── generos.js · artistas.js · canciones.js · cuentas.js · reproducciones.js · recomendaciones.js · reportes.js
│   ├── auth.js · registro.js · usuarios.js
│   │   └── (reproducciones.js: registrar + miHistorial)
├── pages/
│   ├── admin/                # Géneros, artistas y cuentas (A6, A7, A8) + admin.css compartido
│   ├── artista/              # Perfil, top, crear y mis canciones (A2–A5) + CancionForm
│   ├── login/ · registro/    # Login (D3) y registro de oyente y artista (D4, D5)
│   ├── landing/ · busqueda/  # Portada de bienvenida con vista previa y resultados de búsqueda (D10)
│   ├── oyente/               # Inicio "Para ti" (N7), historial (N8) y perfil del oyente (D6)
│   ├── generos/ · artistas/  # Explorar géneros (D7) y artistas con su detalle (D8)
│   ├── analista/             # Dashboard de reportes (N9)
│   ├── diseno/               # Muestrario del sistema de diseño (D1)
│   └── diagnostico/          # Prueba del cliente HTTP contra la API real (N1)
└── utils/
    ├── format.js             # Duración m:ss, fechas, números, miniatura de YouTube
    └── youtube.js            # extraerYoutubeId (misma regla que el backend) y linkDesdeId
```

## Cliente HTTP e interceptor (N1)

Todo pasa por `src/api.js`:

```js
import { apiFetch, authFetch } from '../api.js'

await apiFetch('/health')                       // petición sin token
await authFetch('/generos')                     // añade Authorization: Bearer <token>
await authFetch('/generos', { method: 'POST', body: JSON.stringify({ nombre: 'Rock' }) })
```

- `authFetch` adjunta el token de `localStorage['udfy_token']` (lo guarda `auth/token.js`).
- Un error del backend lanza `ApiClientError` con `status` y `body` (el `{ timestamp, status, error, message, path }` del backend).
- El interceptor (`auth/interceptor.js`) se dispara en **todas** las peticiones a `/api/**`:
  - `401` → borra el token, avisa a la sesión y lleva a `/login`.
  - `400`, `403` y `409` → muestran en pantalla el `message` del backend.
  - `404` y `500` → mensaje genérico; los errores de red avisan a `ServerGate`.
- `components/auth/AuthInterceptor.jsx` conecta el interceptor con los toasts y la navegación; ya está montado en `main.jsx`.
- `skipInterceptor: true` desactiva las reglas (se usa en el login de prueba y en las pruebas del diagnóstico).

En local, `/diagnostico` permite comprobarlo contra la API real: login de prueba, token pegado a mano y botones para ver el `200`, `400`, `403`, `409` y el `401` que redirige al login.

## Reproductor (N4)

`components/reproductor/ReproductorYouTube.jsx` usa la IFrame Player API oficial (no un iframe plano) para poder controlar la reproducción:

```jsx
<ReproductorYouTube
  youtubeId={cancion.youtubeId}   // sin youtubeId muestra estado vacío
  idCancion={cancion.idCancion}
  titulo={`${cancion.titulo} — ${cancion.nombreArtista}`}  // accesibilidad del iframe
  onFin={(idCancion, segundos) => registrar(idCancion, segundos, true)}
  onInterrumpida={(idCancion, segundos) => registrar(idCancion, segundos, false)}
/>
```

Incluye botón reproducir/pausar, barra de progreso con búsqueda (`seekTo`), tiempo `m:ss` y estados de carga (API de YouTube), error (con reintentar) y vacío. Es responsive (marco 16:9).

**Registro de reproducciones (N5):** la página `/reproductor` llama a `POST /api/reproducciones` (solo OYENTE) mediante `services/reproducciones.js` al **terminar la canción** (`onFin`, `completada: true`) o al **cambiar de pista / salir** (`onInterrumpida`, `completada: false`), enviando los segundos escuchados convertidos a minutos con `aMinutos` (2 decimales). El `id_usuario` sale del JWT y nunca se envía. Si la canción ya terminó, el cambio de pista no duplica el registro.

## Inicio del oyente (N7)

Con sesión OYENTE la ruta `/` muestra "Para ti": las recomendaciones de
`GET /api/recomendaciones/me?limit=10` (`services/recomendaciones.js`) en
tarjetas con miniatura de YouTube, artista, género y duración. Cada
tarjeta alimenta la cola (N6): "Reproducir" salta a la pista y "Encolar"
la añade; "Reproducir todo" y "Encolar todas" cargan la lista completa.
Las canciones sin `youtubeId` muestran "Sin video disponible" y su botón
de reproducir se deshabilita. Otros roles y visitantes siguen viendo la
portada. La app ya ocupa el ancho completo del navegador (`#root` sin el
límite de 1126px de la plantilla).

## Historial del oyente (N8)

`/historial` (solo OYENTE) lista `GET /api/reproducciones/me` paginado
(`services/reproducciones.js: miHistorial`), descendente por fecha: cada
fila muestra fecha y hora (`formatearFechaHora`), título, artista, género,
minutos reproducidos y una insignia "Completada"/"Incompleta". Con carga
(skeleton), error con reintentar y estado vacío. Las filas no son
reproducibles: el historial no trae `youtubeId` y el backend no expone
`GET /api/canciones/{id}`.

## Cola y mini-player (N6)

`ColaProvider` (encima de las rutas) guarda la cola y la pista actual; el
`MiniPlayer` se monta en el `Layout` **fuera de `<Outlet/>`**, así la
navegación no lo desmonta y el iframe de YouTube sigue sonando entre
pantallas.

- La página `/reproductor` ofrece "Reproducir" (salta a esa pista ahora,
  insertándola después de la actual) y "Encolar" (la añade al final).
- La barra fija incluye el reproductor compacto, Anterior/Siguiente,
  panel de la cola (quitar pista, limpiar) y "Quitar" para detener.
- El registro de N5 sigue ocurriendo al terminar la pista (`completada:
  true`) o al saltar a otra (`completada: false`) mediante el hook
  `hooks/useRegistroReproducciones` (solo OYENTE); terminar una pista
  avanza automáticamente a la siguiente de la cola.
- Con la cola vacía el mini-player desaparece; los toasts se elevan para
  no tapar la barra.

## Dashboard de reportes (N9)

`/reportes` (roles ANALISTA y ADMIN) reúne los cinco reportes del
backend en una sola pantalla con gráficas en CSS puro
(`components/reportes/Graficas.jsx`, sin librerías): columnas para las
series de tiempo (reproducciones por mes y usuarios por año, `limit`
24) y barras horizontales para los top (reproducciones por canción,
minutos por oyente y minutos por género, paginados con `page`/`size`
leídos desde `Page.content`). Cada sección maneja carga, error con
reintentar y vacío. Las series agrupan en zona America/Bogota.

## Rutas (N3)

React Router 7 con `BrowserRouter`; Cloudflare sirve `index.html` en enlaces profundos (`wrangler.jsonc`: `single-page-application`). `rutas.js` concentra los paths.

| Ruta | Qué muestra | Rol |
|---|---|---|
| `/` | Inicio por rol: recomendaciones para OYENTE (N7); landing con búsqueda y vista previa de 30 s para el resto (D10) | público |
| `/buscar?q=` | Resultados de búsqueda de artistas y géneros, filtrados en el navegador (D10) | autenticado |
| `/login` | Formulario de inicio de sesión (N2) | público |
| `/diagnostico` | Diagnóstico del cliente HTTP (N1) | público |
| `/403` | Pantalla "Sin permiso" | público |
| `/registro/oyente` | Registro de oyente (D4) | público |
| `/registro/artista` | Registro de artista (D5) | público |
| `/diseno` | Muestrario del sistema de diseño (D1) | público |
| `/generos` · `/genero/:idGenero/canciones` | Explorar géneros y sus canciones (D7) | autenticado |
| `/artistas` · `/artistas/:idArtista` | Explorar artistas y su detalle (D8) | autenticado |
| `/mi-perfil` | Perfil del oyente (D6) | OYENTE |
| `/reproductor` | Reproductor con registro de reproducciones (N4, N5) | autenticado |
| `/historial` | Historial de reproducciones del oyente (N8) | OYENTE |
| `/reportes` | Dashboard con los cinco reportes (N9) | ANALISTA, ADMIN |
| *(todas)* | Mini-player fijo con cola de reproducción (N6) | con canción en cola |
| `/mi-perfil-artista` | Perfil del artista (A2) | ARTISTA |
| `/mis-canciones` | Mis canciones y edición (A5) | ARTISTA |
| `/cancion/nueva` | Crear canción (A4) | ARTISTA |
| `/mis-top-canciones` | Top del artista (A3) | ARTISTA |
| `/generos/admin` | Géneros (A6) | ADMIN |
| `/artistas/admin` | Artistas (A7) | ADMIN |
| `/cuentas` | Cuentas (A8) | ADMIN |
| `*` | 404 · Página no encontrada | público |

Las rutas protegidas se agrupan bajo `<ProtectedRoute roles={[...]}/>` (ruta-layout): sin sesión redirige a `/login` (recordando la ruta de origen en `state.desde`) y con otro rol redirige a `/403` con los roles requeridos. El menú lateral (`components/layout/enlaces.js`) muestra los enlaces según el rol de la sesión. Para navegar dentro de la app usa siempre `<Link>`/`NavLink` o `navigate()`, nunca `<a href>`: un `<a>` recarga la página y corta la música del mini-player.

## Componentes compartidos (`components/ui`)

Se importan todos desde `components/ui`:

```jsx
import {
  AsyncContent, EmptyState, ErrorState,        // estados de una petición
  SkeletonCards, SkeletonList, SkeletonText,  // placeholders de carga
  Pagination,                                  // para respuestas Page<...> del backend
  ConfirmDialog,                               // modal de confirmación accesible
  useToast,                                    // notificaciones
  getErrorMessage,                             // error de la API → mensaje para el usuario
} from '../components/ui'
```

**Carga / error / vacío en una línea:**

```jsx
<AsyncContent
  loading={loading}
  error={error}
  isEmpty={items.length === 0}
  onRetry={recargar}
  skeleton={<SkeletonCards count={6} />}
  empty={<EmptyState title="Sin canciones" message="Aún no hay nada aquí." />}
>
  {/* contenido */}
</AsyncContent>
```

**Paginación:** recibe el objeto `Page` tal cual lo devuelve el backend (`number` empieza en 0).

```jsx
<Pagination page={data} onPageChange={(p) => setPage(p)} disabled={loading} />
```

**Toasts:** `ToastProvider` ya envuelve la app en `main.jsx`.

```jsx
const toast = useToast()
toast.success('Guardado')
toast.error(err)          // acepta el Error de la API o un string
```

**Modal de confirmación:** `<dialog>` nativo (atrapa el foco, cierra con Escape).

```jsx
<ConfirmDialog open={abierto} title="¿Eliminar?" danger loading={borrando}
  error={mensaje} onConfirm={borrar} onCancel={() => setAbierto(false)}>
  Esta acción no se puede deshacer.
</ConfirmDialog>
```

**Servidor dormido:** `ServerGate` comprueba `GET /api/health` antes de mostrar la app. `useServerStatus().recheck()` vuelve a mostrar la pantalla de "despertando el servidor" (útil si una petición falla por red).

## Pruebas E2E (A10)

Playwright abre la app en un navegador real y recorre los flujos como un usuario. **Nunca tocan el backend real**: la app arranca con `VITE_API_URL` apuntando a un host ficticio (`http://api.udfy.test/api`) y cada prueba responde las peticiones con datos simulados. Así no se crean datos basura en Railway ni hacen falta contraseñas de cuentas ADMIN o ARTISTA.

```bash
npx playwright install chromium   # solo la primera vez
npm run test:e2e                  # arranca Vite en el puerto 5199 y corre todo
npm run test:e2e -- --project=movil e2e/artista.spec.js   # solo un archivo / un dispositivo
npx playwright show-report        # informe HTML con trazas de los fallos
```

| Archivo | Qué cubre |
|---|---|
| `e2e/navegacion.spec.js` | Arranque con `ServerGate` (servidor despierto y "despertando"), 404, rutas protegidas → `/login`, rol sin permiso → `/403`, login (validación, credenciales malas, entrada por rol) y cierre de sesión |
| `e2e/artista.spec.js` | Mis canciones (lista, editar, vacío, reintentar), crear canción (validación del link de YouTube, foco y cuerpo enviado), perfil y top |
| `e2e/admin.spec.js` | Crear género y duplicado (409), eliminar artista con el 409 en el modal, cambiar rol de una cuenta |
| `e2e/oyente.spec.js` | Inicio "Para ti", explorar géneros y artistas hasta el detalle, dashboard del analista |
| `e2e/landing.spec.js` | Landing para visitante y con sesión, vista previa de 30 s (un reproductor a la vez), búsqueda sin sesión → login, resultados por nombre/país/género sin tildes y estado vacío |
| `e2e/accesibilidad.spec.js` | axe-core en 16 pantallas por rol, sin scroll horizontal y login solo con teclado |

Cada prueba corre en tres proyectos: **escritorio**, **móvil** (Pixel 7) y **modo oscuro** (solo accesibilidad).

Para simular la API en una prueba nueva:

```js
import { iniciarSesionComo, pagina, simularApi, errorApi, CANCIONES } from './apiSimulada.js'

await iniciarSesionComo(page, 'ARTISTA')                    // JWT falso con id_artista 7
const peticiones = await simularApi(page, {
  'GET /canciones/artista/:id': pagina(CANCIONES, 0, 10),   // :id comodín
  'POST /canciones': ({ cuerpo }) => ({ status: 201, json: { ...cuerpo, idCancion: 99 } }),
  'DELETE /artistas/7': errorApi(409, 'No se puede completar la operación porque hay registros relacionados'),
})
// peticiones[] guarda método, ruta y cuerpo de lo que mandó la app
```

Una ruta sin simular responde `404`, así que si una pantalla llama a un endpoint nuevo la prueba lo hace evidente.

## Convenciones

- **Una función por endpoint** en `services/`. Nunca envíes `idUsuario` ni `idArtista` en el body: la propiedad la decide el JWT.
- **Valida en el cliente** lo que el backend responde como `Validation failed` (no dice qué campo falla).
- **Traduce los errores** del backend a mensajes claros (ver `mensajeError*` en cada servicio).
- Cada pantalla maneja **carga, error y vacío**, y es **responsive** (móvil 375 px, tablet y escritorio).
- Clases CSS con prefijo por módulo (`ui-`, `srv-`, `adm-`, `art-`, `ly-`, `lgn-`…) para no chocar entre equipos.
- Colores con los tokens de `index.css` (`--text`, `--danger-text`, `--accent`…), no con hex sueltos: así funcionan en modo claro y oscuro con buen contraste.

## Accesibilidad

Checklist aplicado en los componentes y páginas existentes; síguelo en las nuevas:

- Cada `input`/`select` tiene `<label>` (o `aria-label`); los errores se enlazan con `aria-invalid` + `aria-describedby`.
- Al enviar un formulario con errores, el foco va al primer campo inválido.
- Estados de carga con `role="status"` / `aria-busy`; errores con `role="alert"`; toasts en una región `aria-live`.
- Botones con texto accesible cuando el visible es ambiguo (p. ej. `aria-label="Editar Rock"`). El `aria-label` debe **contener el texto visible** tal cual: botón "Ver" → `aria-label="Ver contraseña"`, no "Mostrar contraseña" (quien usa control por voz dice lo que ve).
- Contraste mínimo 4.5:1 en texto: para texto de error o botones de peligro usa `--danger-text` / `.ui-btn--danger`, no `#e5484d` sobre blanco.
- Foco visible (`:focus-visible`) en botones e inputs; modales con `<dialog>` nativo.
- Animaciones desactivadas con `prefers-reduced-motion`.
- Imágenes decorativas con `alt=""`; `lang="es"` en `index.html`.
- Ninguna pantalla debe tener scroll horizontal en móvil.

`npm run test:e2e` comprueba todo esto con axe-core (WCAG 2.1 A/AA) en las pantallas principales, en escritorio, móvil y modo oscuro.

## Problemas conocidos y pendientes

- **`services/http.js` es una fachada:** `authRequest` y `leerClaims` delegan en `api.js` y `auth/token.js`; el token vive en un solo sitio (`auth/token.js`).
- **Registro de artista:** `GET /api/generos` exige token, así que un visitante no puede cargar los géneros en el registro (ver la guía).
- **Pantallas nuevas:** añade sus pruebas en `e2e/` y la ruta a la lista `PANTALLAS` de `e2e/accesibilidad.spec.js`.
