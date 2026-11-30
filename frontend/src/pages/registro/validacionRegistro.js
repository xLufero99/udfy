const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const VALIDADORES = {
  nombre: (valor) => (valor.trim() ? '' : 'Escribe tu nombre.'),
  email: (valor) => {
    if (!valor.trim()) return 'Escribe tu correo.'
    return EMAIL_RE.test(valor.trim()) ? '' : 'El correo no es válido.'
  },
  password: (valor) => {
    if (!valor) return 'Escribe una contraseña.'
    return valor.length >= 8 ? '' : 'Debe tener mínimo 8 caracteres.'
  },
    pais: (valor) => (valor.trim() ? '' : 'Elige tu país.'),
  edad: (valor) => {
    if (!valor.trim()) return 'Escribe tu edad.'
    const edad = Number(valor)
    return Number.isInteger(edad) && edad >= 1 && edad <= 119
      ? ''
      : 'Escribe un número entero entre 1 y 119.'
  },
  idGenero: (valor) => {
    const texto = String(valor).trim()
    if (!texto) return 'Indica el género.'
    const id = Number(texto)
    return Number.isInteger(id) && id >= 1 ? '' : 'Escribe un número entero positivo.'
  },
}