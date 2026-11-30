import { expect, test } from '@playwright/test'
import { ARTISTAS, CANCIONES, GENEROS, iniciarSesionComo, pagina, simularApi } from './apiSimulada.js'

/** Respuestas comunes de las pantallas de oyente, exploración y reportes. */
const RUTAS_OYENTE = {
  'GET /recomendaciones/me': CANCIONES.map((c) => ({ ...c, motivo: 'Por tus géneros' })),
  'GET /canciones/genero/:id': pagina(CANCIONES, 0, 20),
  'GET /canciones/artista/:id': pagina(CANCIONES, 0, 20),
  'GET /artistas/:id': ARTISTAS[0],
  'GET /reproducciones/me': pagina([], 0, 20),
  'POST /reproducciones': { status: 201, json: { idReproduccion: 1 } },
}

test('el oyente ve sus recomendaciones en el inicio', async ({ page }) => {
  await iniciarSesionComo(page, 'OYENTE')
  await simularApi(page, RUTAS_OYENTE)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Para ti' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reproducir Cumbre' })).toBeVisible()
})

test('explorar géneros y artistas', async ({ page }) => {
  await iniciarSesionComo(page, 'OYENTE')
  await simularApi(page, RUTAS_OYENTE)

  await page.goto('/generos')
  await expect(page.getByRole('heading', { level: 1, name: 'Explorar géneros' })).toBeVisible()
  for (const g of GENEROS) await expect(page.getByText(g.nombre).first()).toBeVisible()

  await page.goto('/artistas')
  await expect(page.getByRole('heading', { level: 1, name: 'Explorar artistas' })).toBeVisible()
  await page.getByText('Los Andes').first().click()
  await expect(page).toHaveURL(/\/artistas\/7$/)
  await expect(page.getByText('Cumbre').first()).toBeVisible()
})

test('el analista entra a reportes', async ({ page }) => {
  await iniciarSesionComo(page, 'ANALISTA')
  await simularApi(page, {
    'GET /reportes/reproducciones-por-cancion': pagina([], 0, 10),
    'GET /reportes/minutos-por-oyente': pagina([], 0, 10),
    'GET /reportes/minutos-por-genero': pagina([], 0, 10),
    'GET /reportes/reproducciones-por-mes': [],
    'GET /reportes/usuarios-por-anio': [],
  })
  await page.goto('/reportes')
  await expect(page.getByRole('heading', { level: 1, name: 'Reportes' })).toBeVisible()
})
