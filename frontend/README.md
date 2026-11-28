# UDfy · Frontend

Frontend en React de **UDfy**, la plataforma de streaming musical de la Universidad Distrital.
Consume la API REST ya desplegada en Railway. El contrato completo del backend (endpoints, campos, errores y roles) está en [`guia_para_frontend.md`](./guia_para_frontend.md): **léela antes de tocar código**.

- **Producción:** https://udfy.pages.dev (Cloudflare Pages)
- **API:** https://udfy-production.up.railway.app/api · [Swagger](https://udfy-production.up.railway.app/swagger-ui/index.html)

## Stack

React 19 · Vite 8 · Tailwind CSS 4 · Oxlint · JavaScript (sin TypeScript).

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

`VITE_API_URL` debe terminar en `/api`; las rutas que se pasan al cliente empiezan por `/` (`/generos`, no `/api/generos`).

## Flujo de trabajo

1. Actualiza `main` y crea **una rama por issue** con el nombre del issue: `a6-admin-generos`, `n3-router`…
2. Antes de cada commit: `npm run lint` y `npm run build` sin errores.
3. Abre el PR hacia `main` con **`Closes #N`** en la descripción (cierra el issue al hacer merge).
4. Al hacer **merge a `main`**, Cloudflare Pages despliega solo. Borra la rama después.

## Estructura

```text
src/
├── api.js                    # Cliente HTTP: API_BASE_URL, apiFetch, authFetch, ApiClientError
├── main.jsx                  # ToastProvider > AuthInterceptor > ServerGate > App
├── auth/
│   ├── token.js              # JWT en localStorage: getToken, setToken, clearToken, getSession
│   ├── interceptor.js        # Reglas de error: 401 → login; 400/403/409 → message del backend
│   └── navigate.js           # Rutas y navegación mínima con History API (el router llega en N3)
├── components/
│   ├── ui/                   # Componentes compartidos de UX (A1, A7)
│   ├── auth/                 # AuthInterceptor: conecta el interceptor con los toasts
│   └── server/               # ServerGate: despierta el backend antes de mostrar la app (A9)
├── services/                 # Una función por endpoint
│   ├── http.js               # authRequest (Bearer) y leerClaims (JWT)
│   ├── generos.js · artistas.js · canciones.js · cuentas.js
├── pages/
│   ├── admin/                # Géneros, artistas y cuentas (A6, A7, A8) + admin.css compartido
│   ├── artista/              # Perfil, top, crear y mis canciones (A2–A5) + CancionForm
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

## Rutas actuales

El router completo llega en N3; por ahora `App.jsx` enruta a mano con la History API:

| Ruta | Qué muestra |
|---|---|
| `/` | Portada simple |
| `/diagnostico` | Diagnóstico del cliente HTTP (N1) |
| `/login` | Placeholder: el formulario de login entra en N2 |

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

## Páginas listas para enrutar (N3)

Todas son `export default` y no reciben props: el usuario sale del JWT.

| Página | Ruta sugerida | Rol | Issue |
|---|---|---|---|
| `pages/admin/AdminGenerosPage.jsx` | `/generos/admin` | ADMIN | A6 |
| `pages/admin/AdminArtistasPage.jsx` | `/artistas/admin` | ADMIN | A7 |
| `pages/admin/AdminCuentasPage.jsx` | `/cuentas` | ADMIN | A8 |
| `pages/artista/ArtistaPerfilPage.jsx` | `/mi-perfil-artista` | ARTISTA | A2 |
| `pages/artista/ArtistaTopCancionesPage.jsx` | `/mis-top-canciones` | ARTISTA | A3 |
| `pages/artista/CrearCancionPage.jsx` | `/cancion/nueva` | ARTISTA | A4 |
| `pages/artista/MisCancionesPage.jsx` | `/mis-canciones` | ARTISTA | A5 |

La edición de canciones vive dentro de `/mis-canciones`: el backend no tiene `GET /api/canciones/{id}`, así que `/cancion/:id/editar` no podría cargar la canción por id.

## Convenciones

- **Una función por endpoint** en `services/`. Nunca envíes `idUsuario` ni `idArtista` en el body: la propiedad la decide el JWT.
- **Valida en el cliente** lo que el backend responde como `Validation failed` (no dice qué campo falla).
- **Traduce los errores** del backend a mensajes claros (ver `mensajeError*` en cada servicio).
- Cada pantalla maneja **carga, error y vacío**, y es **responsive** (móvil 375 px, tablet y escritorio).
- Clases CSS con prefijo por módulo (`ui-`, `srv-`, `adm-`, `art-`) para no chocar entre equipos.

## Accesibilidad

Checklist aplicado en los componentes y páginas existentes; síguelo en las nuevas:

- Cada `input`/`select` tiene `<label>` (o `aria-label`); los errores se enlazan con `aria-invalid` + `aria-describedby`.
- Al enviar un formulario con errores, el foco va al primer campo inválido.
- Estados de carga con `role="status"` / `aria-busy`; errores con `role="alert"`; toasts en una región `aria-live`.
- Botones con texto accesible cuando el visible es ambiguo (p. ej. `aria-label="Editar Rock"`).
- Foco visible (`:focus-visible`) en botones e inputs; modales con `<dialog>` nativo.
- Animaciones desactivadas con `prefers-reduced-motion`.
- Imágenes decorativas con `alt=""`; `lang="es"` en `index.html`.

## Problemas conocidos y pendientes

- **Sin router todavía (N3):** las páginas no tienen URL hasta que se añada el router.
- **`services/http.js` es una fachada:** `authRequest` y `leerClaims` delegan en `api.js` y `auth/token.js`; el token vive en un solo sitio (`auth/token.js`).
- **`index.css`:** el `@import "tailwindcss"` está dentro del bloque `@media (prefers-color-scheme: dark)`, así que las utilidades de Tailwind solo cargan en modo oscuro. Le corresponde al sistema de diseño (D1).
- **Registro de artista:** `GET /api/generos` exige token, así que un visitante no puede cargar los géneros en el registro (ver la guía).
- **Pruebas E2E (A10):** pendientes hasta que estén mergeados el router, el login y el resto de pantallas.
