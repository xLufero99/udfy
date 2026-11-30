import { expect, test } from '@playwright/test'
import { errorApi, iniciarSesionComo, simularApi, tokenFalso } from './apiSimulada.js'

test.describe('Arranque y navegación', () => {
  test('la portada carga cuando el servidor responde', async ({ page }) => {
    await simularApi(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Bienvenido a UDfy' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Iniciar sesión' }).first()).toBeVisible()
  })

  test('muestra "despertando el servidor" mientras el backend arranca', async ({ page }) => {
    let despierto = false
    await simularApi(page, {
      'GET /health': () => (despierto ? { status: 'UP' } : errorApi(503, 'Service Unavailable')),
    })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Despertando el servidor…' })).toBeVisible()
    despierto = true
    await expect(page.getByRole('heading', { level: 1, name: 'Bienvenido a UDfy' })).toBeVisible({ timeout: 15_000 })
  })

  test('una ruta inexistente muestra la página 404', async ({ page }) => {
    await simularApi(page)
    await page.goto('/esta-ruta-no-existe')
    await expect(page.getByText(/404|no existe|no encontr/i).first()).toBeVisible()
  })

  test('una ruta protegida sin sesión manda al login', async ({ page }) => {
    await simularApi(page)
    await page.goto('/mis-canciones')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible()
  })

  test('un rol sin permiso termina en /403', async ({ page }) => {
    await simularApi(page)
    await iniciarSesionComo(page, 'OYENTE')
    await page.goto('/cuentas')
    await expect(page).toHaveURL(/\/403$/)
  })
})

test.describe('Login', () => {
  test('valida los campos antes de llamar a la API', async ({ page }) => {
    const peticiones = await simularApi(page)
    await page.goto('/login')
    await page.getByRole('button', { name: 'Iniciar sesión' }).last().click()
    await expect(page.getByText('Escribe tu correo.')).toBeVisible()
    await expect(page.getByLabel('Correo')).toBeFocused()
    expect(peticiones.some((p) => p.ruta === '/auth/login')).toBe(false)
  })

  test('credenciales incorrectas muestran un mensaje claro', async ({ page }) => {
    await simularApi(page, { 'POST /auth/login': errorApi(401, 'Invalid credentials', '/api/auth/login') })
    await page.goto('/login')
    await page.getByLabel('Correo').fill('nadie@ud.edu.co')
    await page.getByLabel('Contraseña', { exact: true }).fill('incorrecta')
    await page.getByRole('button', { name: 'Iniciar sesión' }).last().click()
    await expect(page.getByRole('alert').filter({ hasText: 'Correo o contraseña incorrectos.' })).toBeVisible()
  })

  test('un artista entra y llega a sus canciones; luego cierra sesión', async ({ page }) => {
    const peticiones = await simularApi(page, {
      'POST /auth/login': { token: tokenFalso('ARTISTA') },
      'GET /canciones/artista/7': { status: 200, json: { content: [], number: 0, size: 10, totalElements: 0, totalPages: 0 } },
    })
    await page.goto('/login')
    await page.getByLabel('Correo').fill('  Artista@UD.edu.co ')
    await page.getByLabel('Contraseña', { exact: true }).fill('secreta123')
    await page.getByRole('button', { name: 'Iniciar sesión' }).last().click()

    await expect(page).toHaveURL(/\/mis-canciones$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Mis canciones' })).toBeVisible()
    const login = peticiones.find((p) => p.ruta === '/auth/login')
    expect(login.cuerpo).toEqual({ email: 'artista@ud.edu.co', password: 'secreta123' })

    await page.getByRole('button', { name: 'Cerrar sesión' }).click()
    await page.goto('/mis-canciones')
    await expect(page).toHaveURL(/\/login$/)
  })
})
