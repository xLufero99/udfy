import { expect, test } from '@playwright/test'
import { iniciarSesionComo, simularApi } from './apiSimulada.js'

test.describe('Landing (D10)', () => {
  test('un visitante ve la bienvenida, los accesos y la vista previa', async ({ page }) => {
    await simularApi(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Bienvenido a UDfy' })).toBeVisible()
    await expect(page.getByText('Inicia sesión para explorar el catálogo')).toBeVisible()

    const main = page.getByRole('main')
    await expect(main.getByRole('link', { name: 'Crear cuenta de oyente' })).toBeVisible()
    await main.getByRole('link', { name: 'Soy artista' }).click()
    await expect(page).toHaveURL(/\/registro\/artista$/)
  })

  test('la vista previa abre y cierra un solo reproductor a la vez', async ({ page }) => {
    await simularApi(page)
    await page.goto('/')
    const botones = page.getByRole('button', { name: /^Escuchar 30 s de / })
    await expect(botones.first()).toBeVisible()

    await botones.nth(0).click()
    await expect(page.getByRole('button', { name: /^Cerrar la vista previa de / })).toHaveCount(1)
    await botones.nth(0).click()
    await expect(page.getByRole('button', { name: /^Cerrar la vista previa de / })).toHaveCount(1)

    await page.getByRole('button', { name: /^Cerrar la vista previa de / }).click()
    await expect(page.getByRole('button', { name: /^Cerrar la vista previa de / })).toHaveCount(0)
  })

  test('con sesión de artista la portada ofrece explorar', async ({ page }) => {
    await iniciarSesionComo(page, 'ARTISTA')
    await simularApi(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Bienvenido a UDfy' })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'Explorar géneros' })).toBeVisible()
    await expect(page.getByText('Inicia sesión para explorar el catálogo')).toHaveCount(0)
  })
})

test.describe('Búsqueda (D10)', () => {
  test('sin sesión, buscar lleva al login', async ({ page }) => {
    await simularApi(page)
    await page.goto('/')
    const caja = page.getByRole('searchbox', { name: 'Buscar artistas o géneros' })
    await expect(page.getByRole('button', { name: 'Buscar', exact: true })).toBeDisabled()
    await caja.fill('rock')
    await caja.press('Enter')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('encuentra géneros y artistas por nombre, país o género, sin importar tildes', async ({ page }) => {
    await iniciarSesionComo(page, 'OYENTE')
    const peticiones = await simularApi(page)
    await page.goto('/buscar?q=rock')

    await expect(page.getByRole('heading', { level: 1, name: 'Buscar' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Géneros (1)' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Artistas (1)' })).toBeVisible()
    await expect(page.getByText('Los Andes').first()).toBeVisible()
    expect(peticiones.some((p) => p.ruta.startsWith('/buscar'))).toBe(false)

    const caja = page.getByRole('searchbox', { name: 'Buscar artistas o géneros' })
    await caja.fill('COLÓMBIA')
    await caja.press('Enter')
    await expect(page).toHaveURL(/\/buscar\?q=COL%C3%93MBIA$/)
    await expect(page.getByRole('heading', { name: 'Artistas (2)' })).toBeVisible()
  })

  test('sin coincidencias muestra un estado vacío claro', async ({ page }) => {
    await iniciarSesionComo(page, 'OYENTE')
    await simularApi(page)
    await page.goto('/buscar?q=zzz')
    await expect(page.getByText('Sin resultados para "zzz"')).toBeVisible()
  })
})
