import { expect, test } from '@playwright/test'
import { ARTISTAS, CUENTAS, GENEROS, errorApi, iniciarSesionComo, pagina, simularApi } from './apiSimulada.js'

test.beforeEach(async ({ page }) => {
  await iniciarSesionComo(page, 'ADMIN')
})

test('géneros: crear uno nuevo y avisar si ya existe', async ({ page }) => {
  let creados = 0
  await simularApi(page, {
    'POST /generos': ({ cuerpo }) =>
      ++creados === 1
        ? { status: 201, json: { idGenero: 4, nombre: cuerpo.nombre } }
        : errorApi(409, 'Duplicate entry', '/api/generos'),
  })
  await page.goto('/generos/admin')
  await expect(page.getByText('Vallenato')).toBeVisible()

  const nombre = page.locator('#nuevo-genero')
  await nombre.fill('Cumbia')
  await nombre.press('Enter')
  await expect(page.getByText('Cumbia', { exact: true })).toBeVisible()

  await nombre.fill('Rock')
  await nombre.press('Enter')
  await expect(page.getByText(/ya existe/i).first()).toBeVisible()
})

test('artistas: el 409 al eliminar se explica dentro del modal', async ({ page }) => {
  await simularApi(page, {
    'DELETE /artistas/7': errorApi(409, 'No se puede completar la operación porque hay registros relacionados'),
  })
  await page.goto('/artistas/admin')
  await page.getByRole('button', { name: 'Eliminar Los Andes' }).click()

  const modal = page.getByRole('dialog')
  await expect(modal).toBeVisible()
  await modal.getByRole('button', { name: /eliminar/i }).click()
  await expect(modal.getByText(/canciones|registros|relacionad/i).first()).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
  await expect(page.getByText(ARTISTAS[0].nombre)).toBeVisible()
})

test('cuentas: listar y cambiar el rol con confirmación', async ({ page }) => {
  const peticiones = await simularApi(page, {
    'GET /cuentas': pagina(CUENTAS, 0, 20),
    'PATCH /cuentas/2/rol': ({ cuerpo }) => ({ ...CUENTAS[1], rol: cuerpo.rol }),
    'PUT /cuentas/2/rol': ({ cuerpo }) => ({ ...CUENTAS[1], rol: cuerpo.rol }),
  })
  await page.goto('/cuentas')
  await expect(page.getByText('analista@ud.edu.co')).toBeVisible()

  await page.getByRole('button', { name: 'Cambiar a ADMIN la cuenta analista@ud.edu.co' }).click()
  const modal = page.getByRole('dialog')
  await modal.getByRole('button', { name: /cambiar|confirmar/i }).click()
  await expect(modal).toBeHidden()

  const cambio = peticiones.find((p) => p.ruta === '/cuentas/2/rol')
  expect(cambio.cuerpo).toEqual({ rol: 'ADMIN' })
  await expect(page.getByRole('button', { name: 'Cambiar a ANALISTA la cuenta analista@ud.edu.co' })).toBeVisible()
})

test('géneros del admin usa los datos simulados', async ({ page }) => {
  await simularApi(page)
  await page.goto('/generos/admin')
  for (const g of GENEROS) await expect(page.getByText(g.nombre, { exact: true })).toBeVisible()
})
