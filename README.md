# UDfy Music

Plataforma de streaming musical para proyecto de BD.

## Estructura del repositorio

```
udfy/
├── backend/        # API REST (Spring Boot 4.1.x, Java 21, PostgreSQL/Supabase)
├── frontend/       # Frontend (React 19 + Vite 8, desplegado en Cloudflare Pages)
└── docs/           # Documentación (diccionario de datos en LaTeX)
```

---

## Backend — `backend/`

API REST de streaming musical con autorización en dos niveles (Spring Security + roles de Postgres `SET LOCAL ROLE`).

### Stack
- Java 21, Maven 3.9+
- Spring Boot 4.1.x (última estable de la rama)
- Spring Web MVC, Spring Data JPA, JdbcTemplate (reportes), Bean Validation
- Spring Security + OAuth2 Resource Server (JWT HS256, Nimbus)
- springdoc-openapi (Swagger UI)
- PostgreSQL (Supabase, pooler puerto 5432, SSL obligatorio)


### Modelo de datos (esquema existente en Supabase, no gestionado por JPA)

| Tabla | Campos principales |
|-------|-------------------|
| `genero` | id_genero PK, nombre UNIQUE |
| `artista` | id_artista PK, nombre, pais, edad, id_genero FK |
| `cancion` | id_cancion PK, titulo, id_artista FK, id_genero FK, duracion_segundos, fecha_lanzamiento, youtube_id (VARCHAR 11) |
| `usuario` | id_usuario PK, nombre, pais, edad, fecha_registro |
| `reproduccion` | id_reproduccion PK, id_usuario FK, id_cancion FK, fecha_reproduccion, minutos_reproducidos, completada |
| `cuenta` | id_cuenta PK, email UNIQUE, password_hash, rol, id_usuario FK (nullable), id_artista FK (nullable), fecha_creacion |

Roles de cuenta: `OYENTE`, `ARTISTA`, `ANALISTA`, `ADMIN`.

### Roles de Postgres (NOLOGIN)
`rol_oyente`, `rol_artista`, `rol_analista`, `rol_admin`. El backend ejecuta `SET LOCAL ROLE` según el claim `rol` del JWT dentro de cada transacción `@Transactional`.

### Endpoints y autorización

| Método y ruta | Rol |
|---|---|
| `POST /api/auth/login`, `POST /api/auth/registro/oyente`, `POST /api/auth/registro/artista` | público |
| `GET/PUT /api/usuarios/me` | OYENTE |
| `POST /api/reproducciones`, `GET /api/reproducciones/me` | OYENTE |
| `GET /api/recomendaciones/me` | OYENTE |
| `GET /api/artistas/me/top-canciones` | ARTISTA |
| `GET /api/reportes/reproducciones-por-cancion`, `/minutos-por-oyente`, `/minutos-por-genero`, `/reproducciones-por-mes`, `/usuarios-por-anio` | ANALISTA o ADMIN |
| `POST/GET /api/cuentas`, `PUT /api/cuentas/{id}/rol` | ADMIN |
| `GET /api/generos`, `GET /api/artistas`, `GET /api/canciones/**` | autenticado |
| `POST/PUT /api/generos`, `DELETE /api/artistas/**` | ADMIN |
| `POST/PUT /api/canciones`, `PUT /api/artistas/me` | ARTISTA |

El JWT trae claims: `sub` (id_cuenta), `rol`, `id_usuario` o `id_artista`. La propiedad de los recursos se resuelve siempre con el id del token, nunca del body ni de la URL.

### Variables de entorno (`.env` en `backend/`, no va al repo)

| Variable | Descripción |
|---|---|
| `DB_URL` | `jdbc:postgresql://<host>:5432/postgres?sslmode=require` |
| `DB_USER` | Usuario de conexión del backend |
| `DB_PASSWORD` | Contraseña del usuario |
| `JWT_SECRET` | Secreto HS256, mínimo 32 bytes |
| `ADMIN_EMAIL` | (Opcional) Email de la cuenta ADMIN sembrada al arrancar |
| `ADMIN_PASSWORD` | (Opcional) Contraseña de esa cuenta |
| `PORT` | (Opcional) Puerto del servidor, por defecto 8080 |

### Cómo ejecutar

```bash
# Desde backend/
mvn spring-boot:run
```

Servidor en `http://localhost:8080` (o el puerto de `PORT`).

Swagger UI: `http://localhost:8080/swagger-ui`
OpenAPI: `http://localhost:8080/v3/api-docs`

### Tests

```bash
mvn verify
```

Pruebas unitarias (JUnit + Mockito) sin contexto Spring y sin tocar Supabase.

### Seguridad
- Login: `POST /api/auth/login` (email + password) → JWT expira en 2 horas, sin refresh tokens.
- Contraseñas con BCrypt. Emails guardados en minúscula.
- Registro público solo para OYENTE y ARTISTA. ANALISTA y ADMIN solo los crea un ADMIN.
- Autorización en dos niveles: reglas por endpoint en Spring Security + `SET LOCAL ROLE` de Postgres.
- Canciones: se guarda solo `youtube_id` (extraído por regex, validado `^[A-Za-z0-9_-]{11}$`). No se descarga ni convierte audio.
---

## Frontend — `frontend/`

Cliente web de UDfy, desplegado automáticamente en Cloudflare Pages
(`https://udfy.pages.dev`) con cada commit en `main`. Consume la API REST
descrita arriba. El detalle completo está en
[`frontend/README.md`](./frontend/README.md) y el contrato del backend en
[`frontend/guia_para_frontend.md`](./frontend/guia_para_frontend.md).

### Stack
- React 19 · Vite 8 · React Router 7 · Tailwind CSS 4 (tokens CSS propios) · Oxlint
- JavaScript, sin TypeScript. Sin librerías de gráficas: las del dashboard son CSS puro.
### Cómo ejecutar

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=https://udfy-production.up.railway.app/api
npm run dev            # http://localhost:5173
```

Antes de cada commit: `npm run lint` y `npm run build`.

---

## Documentación — `docs/`

- **Diccionario de datos** ([`docs/diccionario-datos.pdf`](./docs/diccionario-datos.pdf),
  fuente en [`docs/diccionario-datos.tex`](./docs/diccionario-datos.tex)): entidades,
  columnas, tipos, restricciones, relaciones y reglas de negocio de la base de datos.

---

## Cómo contribuir 

1. Compila (`mvn -q verify`) y el servidor arranca.
2. Endpoints probados con tests o ejemplos curl documentados.
3. Documentados en Swagger (`/swagger-ui`).
4. Sin secretos en el repo.
5. Commit claro con la feature o el agregado.
