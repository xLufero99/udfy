import { expect, test } from '@playwright/test'
import { CANCIONES, errorApi, iniciarSesionComo, pagina, simularApi } from './apiSimulada.js'

test.beforeEach(async ({ page }) => {
  await iniciarSesionComo(page, 'ARTISTA')
})

test('mis canciones: lista y edición de una canción', async ({ page }) => {
  const peticiones = await simularApi(page, {
    'GET /canciones/artista/7': pagina(CANCIONES, 0, 10),
    'PUT /canciones/11': ({ cuerpo }) => ({ ...CANCIONES[0], ...cuerpo, youtubeId: CANCIONES[0].youtubeId }),
  })
  await page.goto('/mis-canciones')

  await expect(page.getByText('2 en total')).toBeVisible()
  await expect(page.getByText('Cumbre', { exact: true })).toBeVisible()

  const guardar = page.getByRole('button', { name: 'Guardar cambios' })
  await page.getByRole('button', { name: 'Editar Cumbre' }).click()
  await expect(guardar).toBeDisabled()

  await page.locator('#editar-cancion-11-titulo').fill('Cumbre (en vivo)')
  await guardar.click()

  await expect(page.getByText('Cumbre (en vivo)', { exact: true })).toBeVisible()
  const put = peticiones.find((p) => p.metodo === 'PUT')
  expect(put.ruta).toBe('/canciones/11')
  expect(put.cuerpo).toMatchObject({
    titulo: 'Cumbre (en vivo)',
    duracionSegundos: 215,
    youtubeLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  })
  expect(put.cuerpo).not.toHaveProperty('idArtista')
})

test('mis canciones vacía ofrece publicar y navega sin recargar', async ({ page }) => {
  await simularApi(page, { 'GET /canciones/artista/7': pagina([], 0, 10) })
  await page.goto('/mis-canciones')
  await expect(page.getByText('Aún no has publicado canciones')).toBeVisible()

  await page.evaluate(() => {
    window.__sinRecarga = true
  })
  await page.getByRole('link', { name: 'Publicar canción' }).click()
  await expect(page).toHaveURL(/\/cancion\/nueva$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Nueva canción' })).toBeVisible()
  expect(await page.evaluate(() => window.__sinRecarga)).toBe(true)
})

test('crear canción: valida el link de YouTube y envía el cuerpo correcto', async ({ page }) => {
  const peticiones = await simularApi(page, {
    'POST /canciones': ({ cuerpo }) => ({ status: 201, json: { ...CANCIONES[0], idCancion: 99, titulo: cuerpo.titulo } }),
  })
  await page.goto('/cancion/nueva')

  await page.locator('#nueva-cancion-titulo').fill('Nueva luz')
  await page.locator('#nueva-cancion-genero').selectOption({ label: 'Salsa' })
  await page.locator('#nueva-cancion-fecha').fill('2025-01-20')
  await page.getByLabel('Minutos').fill('3')
  await page.getByLabel('Segundos').fill('5')
  await page.locator('#nueva-cancion-youtube').fill('https://vimeo.com/123')
  await page.getByRole('button', { name: 'Publicar canción' }).click()

  await expect(page.locator('#nueva-cancion-youtube')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#nueva-cancion-youtube')).toBeFocused()
  expect(peticiones.some((p) => p.metodo === 'POST')).toBe(false)

  await page.locator('#nueva-cancion-youtube').fill('https://youtu.be/dQw4w9WgXcQ')
  await expect(page.getByText('Video detectado ✓')).toBeVisible()
  await page.getByRole('button', { name: 'Publicar canción' }).click()

  await expect(page.getByText('“Nueva luz” ya está en el catálogo.')).toBeVisible()
  const post = peticiones.find((p) => p.metodo === 'POST')
  expect(post.cuerpo).toEqual({
    titulo: 'Nueva luz',
    idGenero: 2,
    fechaLanzamiento: '2025-01-20',
    duracionSegundos: 185,
    youtubeLink: 'https://youtu.be/dQw4w9WgXcQ',
  })
})

test('perfil y top de canciones cargan los datos del artista', async ({ page }) => {
  await simularApi(page, {
    'GET /artistas/7': { idArtista: 7, nombre: 'Los Andes', pais: 'Colombia', edad: 30, idGenero: 1, nombreGenero: 'Rock' },
    'GET /artistas/me/top-canciones': [
      { idCancion: 11, titulo: 'Cumbre', totalReproducciones: 120 },
      { idCancion: 12, titulo: 'Páramo', totalReproducciones: 45 },
    ],
  })
  await page.goto('/mi-perfil-artista')
  await expect(page.locator('input[value="Los Andes"]')).toBeVisible()

  await page.goto('/mis-top-canciones')
  await expect(page.getByText('Cumbre').first()).toBeVisible()
  await expect(page.getByText('Páramo').first()).toBeVisible()
})

test('si la API falla, la pantalla ofrece reintentar', async ({ page }) => {
  let caida = true
  await simularApi(page, {
    'GET /canciones/artista/7': () => (caida ? errorApi(500, 'Internal Server Error') : pagina(CANCIONES, 0, 10)),
  })
  await page.goto('/mis-canciones')
  const reintentar = page.getByRole('button', { name: 'Reintentar' })
  await expect(reintentar).toBeVisible()
  caida = false
  await reintentar.click()
  await expect(page.getByText('Cumbre', { exact: true })).toBeVisible()
})
