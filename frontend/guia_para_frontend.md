# Guía para implementar el frontend de UDfy

Esta guía describe el contrato real del backend UDfy y el estado actual del proyecto frontend. Está escrita para que una IA pueda leerla y construir o completar el frontend sin inventar endpoints, campos ni reglas de negocio.

## 0. Instrucciones para la IA

1. Lee esta guía completa antes de modificar archivos.
2. No modifiques el backend, la base de datos ni los roles de PostgreSQL. Esta guía solo describe lo que ya existe.
3. Usa el stack que ya está instalado en `frontend/`; no cambies a TypeScript ni introduces frameworks nuevos sin necesidad.
4. No inventes endpoints. Si necesitas uno que no existe, detente y propónlo; no lo implementes en el frontend como si existiera.
5. La fuente de verdad del contrato es el código del backend y Swagger. Esta guía resume ambos; si hay contradicción, manda el código.
6. No escribas secretos reales en el repo. El único valor público de configuración del frontend es la URL de la API.

---

## 1. Estado actual del proyecto y despliegue

### Repositorio

```text
udfy/
├── backend/    # API REST Spring Boot 4.1.2, Java 21, PostgreSQL/Supabase
└── frontend/   # React + Vite (scaffold inicial)
```

### Frontend

Ruta: `frontend/`.

Stack real, según `frontend/package.json`:

- React 19.3.x
- React DOM 19.3.x
- Vite 8.4.x
- `@vitejs/plugin-react` 6.3.x
- Tailwind CSS 4.3.x con `@tailwindcss/vite`
- Oxlint 1.94.x
- JavaScript, sin TypeScript

Scripts disponibles:

```bash
npm run dev      # servidor local de Vite
npm run build    # genera dist/
npm run lint     # Oxlint
npm run preview  # sirve dist/ localmente
```

Estado actual: `frontend/src/App.jsx` sigue siendo casi la plantilla inicial de Vite. `frontend/src/api.js` ya existe y contiene la URL base y un `apiFetch` simple.

No hay router instalado. React Router no aparece en `package.json`. Si se decide usar un router, hay que añadir la dependencia expresamente; si no, implementa navegación mínima con estado local o con la History API.

### URL de la API

Backend desplegado en Railway:

```text
https://udfy-production.up.railway.app/api
```

El frontend ya la usa en `frontend/src/api.js`:

```js
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://udfy-production.up.railway.app/api'
```

Variable de entorno del frontend:

```env
VITE_API_URL=https://udfy-production.up.railway.app/api
```

Regla importante: `VITE_API_URL` debe terminar en `/api`. Las rutas que se pasan a `apiFetch` empiezan con `/` y se concatenan directamente, por ejemplo `/auth/login`, no `/api/auth/login`.

### Despliegue del frontend

El frontend está desplegado en Cloudflare Pages en:

```text
https://udfy.pages.dev
```

Configución actual en `frontend/wrangler.jsonc`:

```jsonc
{
  "name": "udfy-frontend",
  "compatibility_date": "2026-11-28",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  },
  "build": {
    "command": "npm run build"
  }
}
```

Los commits a la rama `main` compilan y despliegan automáticamente. Por eso, antes de hacer commit, deben pasar:

```bash
npm run lint
npm run build
```

### Swagger

Swagger UI está en la raíz del servidor, no bajo `/api`:

```text
https://udfy-production.up.railway.app/swagger-ui/index.html
```

OpenAPI JSON:

```text
https://udfy-production.up.railway.app/v3/api-docs
```

Swagger tiene configurado `bearerAuth`, pero no documenta roles por endpoint. Para roles y reglas de propiedad, usa esta guía.

---

## 2. Cliente HTTP

### `frontend/src/api.js` actual

```js
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://udfy-production.up.railway.app/api'

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null

  if (!response.ok) {
    throw new Error(data?.message || `Error ${response.status}`)
  }

  return data
}
```

Este helper hace tres cosas importantes:

1. Concatena `API_BASE_URL + path`.
2. Parsea JSON solo si el `Content-Type` lo indica.
3. Lanza `Error(data.message)` cuando la respuesta no es `ok`.

### Recomendación de implementación

Conserva `apiFetch` como capa base y añade un wrapper autenticado. Ejemplo de patrón:

```js
const TOKEN_KEY = 'udfy_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export async function authFetch(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }

  return apiFetch(path, { ...options, headers })
}
```

Para un manejo de errores más rico, puedes cambiar el `apiFetch` para lanzar un error con `status` y `body`, pero mantén `message` para no romper el comportamiento actual:

```js
export class ApiClientError extends Error {
  constructor(status, body) {
    super(body?.message || `Error ${status}`)
    this.name = 'ApiClientError'
    this.status = status
    this.body = body
  }
}

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null

  if (!response.ok) {
    throw new ApiClientError(response.status, data)
  }

  return data
}
```

### CORS

El backend ya permite peticiones desde cualquier origen, incluidos:

- `https://udfy.pages.dev`
- previews de Cloudflare Pages
- `http://localhost:5173`
- cualquier otro origen

CORS tiene `allowCredentials=true`, pero el backend no usa cookies. La autenticación va en el header `Authorization: Bearer <token>`. No hace falta configurar `credentials: 'include'`.

---

## 3. Autenticación y roles

### Login

```http
POST /api/auth/login
Content-Type: application/json
```

Body:

```json
{
  "email": "usuario@ud.edu.co",
  "password": "clave123"
}
```

Respuesta `200`:

```json
{
  "token": "eyJ..."
}
```

Errores:

- `400`: body inválido, por ejemplo email mal formado o password vacío.
- `401`: `Invalid credentials`.

El login no distingue entre “cuenta no existe” y “contraseña incorrecta”: ambos dan `Invalid credentials`.

### Registro público

Solo existen registros públicos para `OYENTE` y `ARTISTA`.

#### Oyente

```http
POST /api/auth/registro/oyente
Content-Type: application/json
```

Body:

```json
{
  "email": "nuevo@ud.edu.co",
  "password": "clave123",
  "nombre": "Ana",
  "pais": "Colombia",
  "edad": 20
}
```

Respuesta `200`:

```json
{
  "message": "Oyente registered",
  "idCuenta": 7
}
```

#### Artista

```http
POST /api/auth/registro/artista
Content-Type: application/json
```

Body:

```json
{
  "email": "artista@ud.edu.co",
  "password": "clave123",
  "nombre": "Banda UD",
  "pais": "Colombia",
  "edad": 25,
  "idGenero": 3
}
```

Respuesta `200`:

```json
{
  "message": "Artista registered",
  "idCuenta": 8
}
```

Reglas:

- `password` mínimo 8 caracteres.
- `edad` entre 1 y 119.
- `email` se guarda en minúsculas.
- Email duplicado en registro público da `400` con mensaje `Email already exists`, no `409`.
- El registro **no devuelve token**. Después de registrar, llama a `/api/auth/login`.
- Registro y login devuelven `200`, no `201`.

Limitación actual: `GET /api/generos` exige token, por lo que un visitante anónimo no puede cargar la lista de géneros para elegir `idGenero` durante el registro de artista. No inventes un endpoint público. Si se necesita, propón el cambio al backend.

### JWT

Después del login, guarda el token y envíalo en cada petición protegida:

```http
Authorization: Bearer <token>
```

Claims del payload:

| Claim | Tipo | Descripción |
|---|---|---|
| `iss` | string | Siempre `udfy` |
| `iat` | número | Epoch seconds de emisión |
| `exp` | número | Epoch seconds de expiración |
| `sub` | string | `id_cuenta`, aunque viene como texto |
| `rol` | string | `OYENTE`, `ARTISTA`, `ANALISTA` o `ADMIN` |
| `id_usuario` | número | Solo en cuentas `OYENTE` |
| `id_artista` | número | Solo en cuentas `ARTISTA` |

Ejemplo de payload de oyente:

```json
{
  "iss": "udfy",
  "sub": "7",
  "rol": "OYENTE",
  "id_usuario": 12,
  "iat": 1764300000,
  "exp": 1764307200
}
```

El token expira en **2 horas**. No hay refresh token. Cuando una petición devuelva `401`, borra el token y lleva al usuario al login.

Helper para leer claims en el frontend:

```js
export function decodeJwt(token) {
  const payload = token.split('.')[1]
    .replace(/-/g, '+')
    .replace(/_/g, '/')
  return JSON.parse(atob(payload))
}

export function getSession() {
  const token = getToken()
  if (!token) return null

  const claims = decodeJwt(token)
  if (claims.exp * 1000 <= Date.now()) {
    clearToken()
    return null
  }

  return {
    token,
    idCuenta: Number(claims.sub),
    rol: claims.rol,
    idUsuario: claims.id_usuario ?? null,
    idArtista: claims.id_artista ?? null
  }
}
```

Este decode es solo para navegación y UI. No es una validación de seguridad: el backend es quien decide los permisos.

### Roles y rutas de la UI sugeridas

| Rol | Acceso recomendado |
|---|---|
| Sin sesión | `/login`, `/registro/oyente`, `/registro/artista` |
| Cualquier rol autenticado | Catálogo: géneros, artistas, canciones por artista/género |
| `OYENTE` | `/mi-perfil`, `/historial`, `/recomendaciones`, reproductor |
| `ARTISTA` | `/mi-perfil-artista`, `/mis-canciones`, `/cancion/nueva`, `/cancion/:id/editar`, `/mis-top-canciones` |
| `ADMIN` | `/cuentas`, `/generos/admin`, `/artistas/admin` |
| `ANALISTA` o `ADMIN` | `/reportes` y sus cinco vistas |

Reglas de navegación:

- Si no hay sesión, las rutas protegidas redirigen a `/login`.
- Si el rol no coincide, muestra pantalla de “Sin permiso”.
- La propiedad de los datos siempre la decide el JWT. Nunca envíes `idUsuario` ni `idArtista` en el body para decir “este es mi perfil”.

---

## 4. Convenciones de la API

### Formato

- JSON con nombres de campos en `camelCase`.
- IDs son números enteros.
- `LocalDate`: cadena `"yyyy-MM-dd"`, por ejemplo `"2023-05-18"`.
- `OffsetDateTime`: ISO-8601 con offset, por ejemplo `"2026-11-28T12:00:00Z"`.
- `BigDecimal`: número JSON, por ejemplo `10.50`.
- Booleanos: `true` / `false`.
- Todas las peticiones autenticadas requieren `Authorization: Bearer <token>`.
- Envía `Content-Type: application/json` cuando haya body.

### Paginación

Los endpoints que devuelven `Page<...>` responden con el objeto completo de Spring Data. El array está en `content`:

```json
{
  "content": [
    { "idGenero": 1, "nombre": "Rock" }
  ],
  "pageable": {},
  "totalElements": 1,
  "totalPages": 1,
  "size": 20,
  "number": 0,
  "first": true,
  "last": true,
  "numberOfElements": 1,
  "empty": false
}
```

Parámetros:

- `page` empieza en `0`; default `0`; valores negativos se convierten en `0`.
- `size` default `20`; máximo `50`; valores mayores se reducen a `50`; valores menores que `1` vuelven a `20`.
- No hay parámetro `sort`; el orden lo fija el backend.

### Límites `limit`

- `/api/recomendaciones/me` y `/api/artistas/me/top-canciones`: default `10`, rango efectivo `1..50`.
- Reportes por mes y por año: default `24`, rango efectivo `1..120`.

### YouTube

En las canciones se envía un link completo en `youtubeLink`. El backend extrae y valida el ID; la respuesta devuelve solo `youtubeId`.

Formatos aceptados:

- `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- `https://youtu.be/dQw4w9WgXcQ`
- `https://www.youtube.com/shorts/dQw4w9WgXcQ`
- `https://www.youtube.com/embed/dQw4w9WgXcQ`
- Hosts permitidos: `youtube.com`, `www.youtube.com`, `m.youtube.com`, `music.youtube.com`, `youtu.be`.

El ID debe cumplir `^[A-Za-z0-9_-]{11}$`. Si no, el backend responde `400` con `Link de YouTube inválido`.

Para reproducir en el frontend, usa el player embebido oficial:

```js
const embedUrl = `https://www.youtube.com/embed/${cancion.youtubeId}`
```

No descargues ni conviertas audio.

---

## 5. Modelos de request y response

### Requests

| Uso | Campos |
|---|---|
| Login | `email: string`, `password: string` |
| Registro oyente | `email`, `password`, `nombre`, `pais`, `edad: number` |
| Registro artista | Igual que oyente más `idGenero: number` |
| Crear cuenta admin | `email`, `password`, `rol: "ANALISTA" \| "ADMIN"` |
| Cambiar rol | `rol: "ANALISTA" \| "ADMIN"` |
| Género | `nombre: string` |
| Actualizar artista | `nombre`, `pais`, `edad: number`, `idGenero: number` |
| Actualizar usuario | `nombre`, `pais`, `edad: number` |
| Crear/editar canción | `titulo`, `idGenero: number`, `duracionSegundos: number`, `youtubeLink: string`, `fechaLanzamiento: "yyyy-MM-dd"` |
| Registrar reproducción | `idCancion: number`, `minutosReproducidos: number`, `completada: boolean` |

### Responses principales

```json
// GeneroResponse
{ "idGenero": 1, "nombre": "Rock" }

// ArtistaResponse
{ "idArtista": 3, "nombre": "Banda UD", "pais": "Colombia", "edad": 25, "idGenero": 1 }

// UsuarioResponse
{
  "idUsuario": 12,
  "nombre": "Ana",
  "pais": "Colombia",
  "edad": 20,
  "fechaRegistro": "2026-11-28T12:00:00Z"
}

// CancionResponse
{
  "idCancion": 9,
  "titulo": "Mi canción",
  "idArtista": 3,
  "nombreArtista": "Banda UD",
  "idGenero": 1,
  "nombreGenero": "Rock",
  "duracionSegundos": 210,
  "fechaLanzamiento": "2023-05-18",
  "youtubeId": "dQw4w9WgXcQ"
}

// CuentaResponse
{
  "idCuenta": 7,
  "email": "admin@ud.edu.co",
  "rol": "ADMIN",
  "idUsuario": null,
  "idArtista": null,
  "fechaCreacion": "2026-11-28T12:00:00Z"
}

// HistorialReproduccionResponse
{
  "idReproduccion": 44,
  "minutosReproducidos": 3.50,
  "completada": true,
  "fechaReproduccion": "2026-11-28T12:10:00Z",
  "idCancion": 9,
  "titulo": "Mi canción",
  "nombreArtista": "Banda UD",
  "nombreGenero": "Rock"
}

// RecomendacionResponse / TopCancionResponse
{
  "idCancion": 9,
  "titulo": "Mi canción",
  "youtubeId": "dQw4w9WgXcQ",
  "duracionSegundos": 210,
  "nombreArtista": "Banda UD",
  "nombreGenero": "Rock",
  "totalReproducciones": 12
}
```

`RecomendacionResponse` no incluye `totalReproducciones`. `TopCancionResponse` no incluye `nombreArtista`.

Respuestas de confirmación:

```json
{ "message": "Oyente registered", "idCuenta": 7 }
{ "message": "Artista registered", "idCuenta": 8 }
{ "message": "Cuenta creada", "idCuenta": 9 }
{ "message": "Reproducción registrada", "idReproduccion": 44 }
```

Respuestas de reportes:

```json
{ "idCancion": 9, "titulo": "Mi canción", "nombreArtista": "Banda UD", "nombreGenero": "Rock", "totalReproducciones": 12 }
{ "idUsuario": 12, "nombre": "Ana", "totalMinutos": 150.25 }
{ "idGenero": 1, "nombre": "Rock", "totalMinutos": 900.50 }
{ "mes": "2026-11", "totalReproducciones": 120 }
{ "anio": 2026, "totalUsuarios": 30 }
```

Los reportes agrupan fechas en zona `America/Bogota`.

---

## 6. Catálogo completo de endpoints

Salvo que se indique lo contrario, cualquier endpoint puede devolver además:

- `401` si falta o es inválido el token.
- `403` si el rol no está permitido.
- `500` si falla el servidor.

### Públicos

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| `GET` | `/api/health` | — | `{ "status": "UP" }` | Útil para verificar deploy |
| `POST` | `/api/auth/login` | `{ email, password }` | `{ token }` | `200`; `401 Invalid credentials` |
| `POST` | `/api/auth/registro/oyente` | `{ email, password, nombre, pais, edad }` | `{ message, idCuenta }` | `200`; duplicado = `400 Email already exists` |
| `POST` | `/api/auth/registro/artista` | `{ email, password, nombre, pais, edad, idGenero }` | `{ message, idCuenta }` | `200`; duplicado = `400 Email already exists` |

### Autenticado, cualquier rol

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| `GET` | `/api/generos` | — | `GeneroResponse[]` | Requiere login |
| `GET` | `/api/artistas` | — | `ArtistaResponse[]` | Requiere login |
| `GET` | `/api/artistas/{id}` | — | `ArtistaResponse` | `400 Artista no encontrado` |
| `GET` | `/api/canciones/artista/{idArtista}?page=0&size=20` | — | `Page<CancionResponse>` | Orden ascendente por `idCancion` |
| `GET` | `/api/canciones/genero/{idGenero}?page=0&size=20` | — | `Page<CancionResponse>` | Orden ascendente por `idCancion` |

No existen:

- `GET /api/canciones`.
- `GET /api/canciones/{id}`.
- `GET /api/artistas/me`. Para el perfil del artista usa `GET /api/artistas/{id}` con el `id_artista` del JWT.

### OYENTE

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| `GET` | `/api/usuarios/me` | — | `UsuarioResponse` | ID sale del JWT |
| `PUT` | `/api/usuarios/me` | `{ nombre, pais, edad }` | `UsuarioResponse` | Edad fuera de rango = `400 Check constraint violation` |
| `POST` | `/api/reproducciones` | `{ idCancion, minutosReproducidos, completada }` | `201 { message, idReproduccion }` | `id_usuario` sale del JWT |
| `GET` | `/api/reproducciones/me?page=0&size=20` | — | `Page<HistorialReproduccionResponse>` | Orden descendente por fecha |
| `GET` | `/api/recomendaciones/me?limit=10` | — | `RecomendacionResponse[]` | `limit` se limita a `1..50` |

`minutosReproducidos` es `NUMERIC(6,2)`: máximo `9999.99`. El backend impone la regla de que una reproducción no puede ser anterior al registro del usuario; si se viola, responde `400 Trigger violation`.

### ARTISTA

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| `GET` | `/api/artistas/me/top-canciones?limit=10` | — | `TopCancionResponse[]` | ID del JWT; `limit` `1..50` |
| `PUT` | `/api/artistas/me` | `{ nombre, pais, edad, idGenero }` | `ArtistaResponse` | ID del JWT |
| `POST` | `/api/canciones` | `{ titulo, idGenero, duracionSegundos, youtubeLink, fechaLanzamiento }` | `201 CancionResponse` | `youtubeLink` se convierte en `youtubeId` |
| `PUT` | `/api/canciones/{idCancion}` | Igual que crear | `CancionResponse` | `404 Canción no encontrada` si no es del artista del JWT |

`duracionSegundos` debe ser mayor que cero. `fechaLanzamiento` debe ser `>= 1900-01-01`.

### ADMIN

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| `POST` | `/api/cuentas` | `{ email, password, rol }` | `201 { message, idCuenta }` | `rol` solo `ANALISTA` o `ADMIN` |
| `GET` | `/api/cuentas?page=0&size=20` | — | `Page<CuentaResponse>` | Orden ascendente por `idCuenta` |
| `PUT` | `/api/cuentas/{idCuenta}/rol` | `{ rol }` | `CuentaResponse` | Solo alterna entre `ANALISTA` y `ADMIN` |
| `POST` | `/api/generos` | `{ nombre }` | `201 GeneroResponse` | Nombre duplicado = `409 Duplicate entry` |
| `PUT` | `/api/generos/{id}` | `{ nombre }` | `GeneroResponse` | `400 Género no encontrado` |
| `DELETE` | `/api/artistas/{id}` | — | `204`, sin body | `409` si el artista tiene canciones |

Un administrador no puede cambiar su propio rol. Desde `/api/cuentas` no se pueden crear ni asignar roles `OYENTE` o `ARTISTA`, ni borrar cuentas.

### ANALISTA o ADMIN

| Método | Ruta | Query | Response |
|---|---|---|---|
| `GET` | `/api/reportes/reproducciones-por-cancion` | `page`, `size` | `Page<ReproduccionPorCancionResponse>` |
| `GET` | `/api/reportes/minutos-por-oyente` | `page`, `size` | `Page<MinutosPorOyenteResponse>` |
| `GET` | `/api/reportes/minutos-por-genero` | `page`, `size` | `Page<MinutosPorGeneroResponse>` |
| `GET` | `/api/reportes/reproducciones-por-mes` | `limit=24` | `ReproduccionPorMesResponse[]` |
| `GET` | `/api/reportes/usuarios-por-anio` | `limit=24` | `UsuariosPorAnioResponse[]` |

---

## 7. Errores

Todas las excepciones manejadas por el backend usan este formato:

```json
{
  "timestamp": "2026-11-28T12:00:00.123Z",
  "status": 409,
  "error": "Conflict",
  "message": "No se puede completar la operación porque hay registros relacionados",
  "path": "/api/artistas/3"
}
```

Campo | Significado
---|---
`timestamp` | ISO-8601 con offset
`status` | Código HTTP numérico
`error` | Reason phrase de HTTP, por ejemplo `Bad Request`, `Conflict`
`message` | Mensaje para mostrar al usuario
`path` | Ruta solicitada

### Mapeo de errores de base de datos

| SQLState | HTTP | `message` |
|---|---|---|
| `23505` | `409` | `Duplicate entry` |
| `23503` | `409` | `No se puede completar la operación porque hay registros relacionados` |
| `23514` | `400` | `Check constraint violation` |
| `23502` | `400` | `Not null constraint violation` |
| `P0001` | `400` | `Trigger violation` |
| `22003` | `400` | `Valor fuera de rango permitido` |
| `22001` | `400` | `Valor de texto demasiado largo` |
| `42501` | `403` | `Insufficient privileges` |
| Otro | `500` | `Internal server error` |

### Otros errores

| Situación | HTTP | `message` |
|---|---|---|
| Body inválido o validación Bean Validation | `400` | `Validation failed` |
| Login incorrecto | `401` | `Invalid credentials` |
| Email repetido en registro | `400` | `Email already exists` |
| Link de YouTube inválido | `400` | `Link de YouTube inválido` |
| No encontrado | `400` o `404` | `Usuario no encontrado`, `Artista no encontrado`, `Género no encontrado`, `Canción no encontrada`, `Cuenta no encontrada` |
| Sin claim esperado en el JWT | `403` | `Token sin claim id_usuario`, `Token sin claim id_artista`, `Token sin claim sub` |
| Falta de permisos del rol | `403` | `Insufficient privileges` |
| Error genérico | `500` | `Internal server error` |

La validación no devuelve detalle por campo: siempre dice `Validation failed`. El frontend debe validar localmente los campos obligatorios, email, password y edades.

Los errores `401` generados por el filtro de seguridad pueden no traer el formato `ApiError`. El cliente debe tolerar respuestas sin JSON y usar un mensaje genérico como “Sesión expirada”.

### Comportamiento recomendado en la UI

| Status | Acción |
|---|---|
| `400` | Mostrar `message`; revisar formulario |
| `401` | Borrar token, cerrar sesión y redirigir a `/login` |
| `403` | Mostrar “No tienes permiso para esta acción” |
| `404` | Mostrar “No encontrado”; en canciones también puede significar que no pertenece al artista |
| `409` | Mostrar `message`; típico de duplicados o registros relacionados |
| `500` | Mostrar mensaje genérico; no exponer detalles técnicos |

---

## 8. Reglas críticas que una IA no debe romper

1. Catálogo privado: géneros, artistas y canciones requieren JWT. Solo son públicos `/api/health`, `/api/auth/**` y Swagger.
2. IDs de propiedad: `id_usuario` e `id_artista` siempre salen del JWT. No se envían en el body de `/api/usuarios/me`, `/api/canciones`, `/api/reproducciones`, etc.
3. Exactitud de rutas: no existe `GET /api/artistas/me` ni `GET /api/canciones/{id}`.
4. Login y registro devuelven `200`, no `201`.
5. Registro no entrega token; hay que llamar al login.
6. Email duplicado en registro público es `400`, no `409`.
7. En canciones se envía `youtubeLink` y se recibe `youtubeId`.
8. `PUT /api/canciones/{idCancion}` de otra cuenta devuelve `404`, no `403`.
9. Borrar un artista con canciones devuelve `409` con mensaje claro.
10. `/api/cuentas` solo gestiona `ANALISTA` y `ADMIN`; no crea oyentes ni artistas.
11. Las respuestas paginadas se leen desde `content`.
12. El token expira en 2 horas y no hay refresh.
13. No guardes secretos del backend en el frontend. `VITE_API_URL` es pública; `JWT_SECRET`, `DB_*` y `ADMIN_*` nunca deben aparecer en el repo frontend.

---

## 9. Pantallas y flujos sugeridos

### Públicas

- `/login`: formulario `email` + `password`; al éxito guarda token y redirige según rol.
- `/registro/oyente`: formulario con `email`, `password`, `nombre`, `pais`, `edad`.
- `/registro/artista`: lo anterior más selector de `idGenero`. Ver limitación en la sección de autenticación.

### Catálogo autenticado

- `/`: portada simple con acceso a catálogo y recomendaciones cuando aplique.
- `/generos`: lista desde `GET /api/generos`.
- `/artistas`: lista desde `GET /api/artistas`.
- `/artistas/:id`: detalle desde `GET /api/artistas/{id}`.
- `/genero/:id/canciones`: `GET /api/canciones/genero/{id}?page=...&size=...`.
- `/artista/:id/canciones`: `GET /api/canciones/artista/{id}?page=...&size=...`.

Cada tarjeta de canción debe mostrar título, artista, género, duración, fecha y un botón de reproducción que abra el embed de YouTube con `youtubeId`.

### OYENTE

- `/mi-perfil`: `GET /api/usuarios/me` y `PUT /api/usuarios/me`.
- `/historial`: `GET /api/reproducciones/me` con paginación.
- `/recomendaciones`: `GET /api/recomendaciones/me?limit=10`.
- Al iniciar una reproducción: `POST /api/reproducciones` con `{ idCancion, minutosReproducidos, completada }`. El `idCancion` viene de la canción seleccionada; `id_usuario` no se envía.

### ARTISTA

- `/mi-perfil-artista`: `PUT /api/artistas/me` y `GET /api/artistas/{idArtista}` usando el claim del JWT.
- `/mis-canciones`: `GET /api/canciones/artista/{idArtista}`.
- `/cancion/nueva`: `POST /api/canciones`.
- `/cancion/:id/editar`: `PUT /api/canciones/{id}`.
- `/mis-top-canciones`: `GET /api/artistas/me/top-canciones?limit=10`.

### ADMIN

- `/cuentas`: listar, crear cuentas `ANALISTA`/`ADMIN` y cambiar roles.
- `/generos/admin`: crear y editar géneros.
- `/artistas/admin`: listar artistas y eliminar con confirmación; manejar `409` si tienen canciones.

### ANALISTA y ADMIN

- `/reportes/reproducciones-por-cancion`
- `/reportes/minutos-por-oyente`
- `/reportes/minutos-por-genero`
- `/reportes/reproducciones-por-mes`
- `/reportes/usuarios-por-anio`

Usa tablas o gráficas simples; no hace falta librería de gráficas si no está instalada.

---

## 10. Estructura de archivos sugerida

No es obligatoria, pero encaja con el stack actual:

```text
frontend/
└── src/
    ├── api.js                 # conservar API_BASE_URL y apiFetch; añadir authFetch
    ├── auth/
    │   ├── AuthContext.jsx    # sesión, login, logout, rol
    │   ├── decodeJwt.js
    │   └── ProtectedRoute.jsx
    ├── components/
    │   ├── Layout.jsx
    │   ├── CancionCard.jsx
    │   ├── Pagination.jsx
    │   └── ErrorMessage.jsx
    ├── pages/
    │   ├── LoginPage.jsx
    │   ├── RegistroOyentePage.jsx
    │   ├── RegistroArtistaPage.jsx
    │   ├── GenerosPage.jsx
    │   ├── ArtistasPage.jsx
    │   ├── ArtistaDetallePage.jsx
    │   ├── CancionesPorArtistaPage.jsx
    │   ├── CancionesPorGeneroPage.jsx
    │   └── ... páginas por rol
    ├── App.jsx
    └── main.jsx
```

Si se usa React Router, añádelo a `package.json`. Si no, implementa un enrutado mínimo sin dependencias nuevas.

---

## 11. Ejemplos rápidos con curl

Health:

```bash
curl https://udfy-production.up.railway.app/api/health
```

Login:

```bash
curl -X POST https://udfy-production.up.railway.app/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"usuario@ud.edu.co","password":"clave123"}'
```

Petición autenticada:

```bash
curl https://udfy-production.up.railway.app/api/generos \
  -H 'Authorization: Bearer TU_TOKEN'
```

Crear canción:

```bash
curl -X POST https://udfy-production.up.railway.app/api/canciones \
  -H 'Authorization: Bearer TU_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "titulo":"Mi canción",
    "idGenero":1,
    "duracionSegundos":210,
    "youtubeLink":"https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "fechaLanzamiento":"2023-05-18"
  }'
```

---

## 12. Checklist antes de commit

1. `npm run lint` sin errores.
2. `npm run build` sin errores y con `dist/` generado.
3. `VITE_API_URL` apunta a `https://udfy-production.up.railway.app/api` en local y en Cloudflare Pages.
4. Login y registro funcionan contra la API desplegada.
5. El token se envía como `Authorization: Bearer ...`.
6. `401` cierra sesión.
7. `403` muestra pantalla de sin permiso.
8. Las tablas paginadas leen `content`.
9. El reproductor usa `youtubeId`, no el link completo.
10. No hay secretos del backend en archivos del frontend.
11. Los cambios en `main` despliegan automáticamente en Cloudflare Pages.

---

## 13. Fuentes de verdad en el repo

Si necesitas confirmar un detalle, revisa estos archivos:

```text
backend/src/main/java/co/edu/udistrital/udfy/controller/          # rutas y status
backend/src/main/java/co/edu/udistrital/udfy/dto/request/         # bodies
backend/src/main/java/co/edu/udistrital/udfy/dto/response/        # respuestas
backend/src/main/java/co/edu/udistrital/udfy/config/SecurityConfig.java
backend/src/main/java/co/edu/udistrital/udfy/config/OpenApiConfig.java
backend/src/main/java/co/edu/udistrital/udfy/exception/GlobalExceptionHandler.java
backend/src/main/java/co/edu/udistrital/udfy/security/jwt/JwtService.java
backend/src/main/java/co/edu/udistrital/udfy/util/YoutubeIdExtractor.java
frontend/src/api.js
frontend/wrangler.jsonc
frontend/package.json
```

Swagger en producción: `https://udfy-production.up.railway.app/swagger-ui/index.html`.
