import { authRequest } from './http.js'

/** Roles que se pueden crear y alternar desde /api/cuentas. */
export const ROLES_GESTIONABLES = ['ANALISTA', 'ADMIN']

/** GET /api/cuentas?page=&size= → Page<CuentaResponse>. Solo ADMIN. Orden ascendente por idCuenta. */
export function listarCuentas(page = 0, size = 20) {
  return authRequest(`/cuentas?page=${page}&size=${size}`)
}

/** POST /api/cuentas → 201 { message, idCuenta }. Solo ADMIN. rol: ANALISTA | ADMIN. */
export function crearCuenta({ email, password, rol }) {
  return authRequest('/cuentas', {
    method: 'POST',
    body: JSON.stringify({ email, password, rol }),
  })
}

/** PUT /api/cuentas/{id}/rol → CuentaResponse. Solo ADMIN. Solo alterna ANALISTA ↔ ADMIN. */
export function cambiarRol(idCuenta, rol) {
  return authRequest(`/cuentas/${idCuenta}/rol`, {
    method: 'PUT',
    body: JSON.stringify({ rol }),
  })
}

/** Traduce los mensajes del backend de cuentas a algo claro para el admin. */
export function mensajeErrorCuenta(error) {
  switch (error?.message) {
    case 'Duplicate entry':
      return 'Ya existe una cuenta con ese correo.'
    case 'Validation failed':
      return 'Revisa los datos: correo válido y contraseña de al menos 8 caracteres.'
    case 'Un administrador no puede cambiar su propio rol':
      return 'No puedes cambiar tu propio rol.'
    case 'La cuenta solo puede alternar entre los roles ANALISTA y ADMIN':
      return 'Las cuentas de oyentes y artistas no pueden cambiar de rol.'
    case 'Cuenta no encontrada':
      return 'La cuenta ya no existe.'
    default:
      return error
  }
}
