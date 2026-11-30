import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { CANCIONES, CUENTAS, iniciarSesionComo, pagina, simularApi } from './apiSimulada.js'

/**
 * Revisión automática de accesibilidad (WCAG 2.1 A/AA) con axe-core en cada pantalla,
 * en escritorio y en móvil. Falla si hay problemas graves o críticos y comprueba
 * que ninguna pantalla tenga scroll horizontal.
 */
const PANTALLAS = [
  { ruta: '/', titulo: 'Bienvenido a UDfy' },
  { ruta: '/login', titulo: 'Iniciar sesión' },
  { ruta: '/registro/oyente', titulo: 'Crear cuenta de oyente' },
  { ruta: '/registro/artista' },
  { ruta: '/mis-canciones', rol: 'ARTISTA', titulo: 'Mis canciones' },
  { ruta: '/cancion/nueva', rol: 'ARTISTA', titulo: 'Nueva canción' },
  { ruta: '/mi-perfil-artista', rol: 'ARTISTA' },
  { ruta: '/mis-top-canciones', rol: 'ARTISTA' },
  { ruta: '/generos/admin', rol: 'ADMIN', titulo: 'Géneros' },
  { ruta: '/artistas/admin', rol: 'ADMIN', titulo: 'Artistas' },
  { ruta: '/cuentas', rol: 'ADMIN', titulo: 'Cuentas' },
  { ruta: '/generos', rol: 'OYENTE', titulo: 'Explorar géneros' },
  { ruta: '/artistas', rol: 'OYENTE', titulo: 'Explorar artistas' },
  { ruta: '/', rol: 'OYENTE', titulo: 'Para ti' },
  { ruta: '/buscar?q=rock', rol: 'OYENTE', titulo: 'Buscar' },
  { ruta: '/reportes', rol: 'ANALISTA', titulo: 'Reportes' },
]

const RUTAS = {
  'GET /canciones/artista/:id': pagina(CANCIONES, 0, 10),
  'GET /canciones/genero/:id': pagina(CANCIONES, 0, 20),
  'GET /artistas/7': { idArtista: 7, nombre: 'Los Andes', pais: 'Colombia', edad: 30, idGenero: 1, nombreGenero: 'Rock' },
  'GET /artistas/me/top-canciones': [{ idCancion: 11, titulo: 'Cumbre', totalReproducciones: 120 }],
  'GET /cuentas': pagina(CUENTAS, 0, 20),
  'GET /recomendaciones/me': CANCIONES,
  'GET /reportes/reproducciones-por-cancion': pagina([], 0, 10),
  'GET /reportes/minutos-por-oyente': pagina([], 0, 10),
  'GET /reportes/minutos-por-genero': pagina([], 0, 10),
  'GET /reportes/reproducciones-por-mes': [],
  'GET /reportes/usuarios-por-anio': [],
}

for (const { ruta, rol, titulo } of PANTALLAS) {
  test(`${ruta} ${rol ? `(${rol})` : '(visitante)'} sin problemas graves de accesibilidad`, async ({ page }) => {
    if (rol) await iniciarSesionComo(page, rol)
    await simularApi(page, RUTAS)
    await page.goto(ruta)
    await expect(page.locator('h1').first()).toBeVisible()
    if (titulo) await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible()
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    const graves = violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)
    expect(graves, graves.join('\n')).toEqual([])

    const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(desborde, 'la página no debe tener scroll horizontal').toBeLessThanOrEqual(1)
  })
}

test('el formulario de login se puede usar solo con teclado', async ({ page }) => {
  await simularApi(page, { 'POST /auth/login': { status: 401, json: { message: 'Invalid credentials', status: 401 } } })
  await page.goto('/login')
  await page.getByLabel('Correo').focus()
  await page.keyboard.type('nadie@ud.edu.co')
  await page.keyboard.press('Tab')
  await page.keyboard.type('incorrecta')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alert').filter({ hasText: 'Correo o contraseña incorrectos.' })).toBeVisible()
})
