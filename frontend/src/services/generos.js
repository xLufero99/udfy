import { authRequest } from './http.js'

/** GET /api/generos → GeneroResponse[] ({ idGenero, nombre }). Cualquier rol autenticado. */
export function listarGeneros() {
  return authRequest('/generos')
}

/** POST /api/generos → 201 GeneroResponse. Solo ADMIN. Nombre duplicado = 409 "Duplicate entry". */
export function crearGenero(nombre) {
  return authRequest('/generos', {
    method: 'POST',
    body: JSON.stringify({ nombre }),
  })
}

/** PUT /api/generos/{id} → GeneroResponse. Solo ADMIN. Inexistente = 400 "Género no encontrado". */
export function actualizarGenero(idGenero, nombre) {
  return authRequest(`/generos/${idGenero}`, {
    method: 'PUT',
    body: JSON.stringify({ nombre }),
  })
}

/** Traduce los mensajes del backend a algo entendible para el admin. */
export function mensajeErrorGenero(error) {
  switch (error?.message) {
    case 'Duplicate entry':
      return 'Ya existe un género con ese nombre.'
    case 'Validation failed':
      return 'El nombre no puede estar vacío.'
    case 'Valor de texto demasiado largo':
      return 'El nombre es demasiado largo.'
    default:
      return error
  }
}
