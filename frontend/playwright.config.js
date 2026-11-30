import { defineConfig, devices } from '@playwright/test'

// Las pruebas E2E nunca tocan el backend real: la app arranca apuntando a un
// host ficticio y cada prueba responde las peticiones con datos simulados
// (ver e2e/apiSimulada.js). Así no se crean datos basura en Railway ni hacen
// falta contraseñas reales.
export const API_FALSA = 'http://api.udfy.test/api'
const PUERTO = 5199

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    trace: 'retain-on-failure',
    locale: 'es-CO',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'movil', use: { ...devices['Pixel 7'] } },
    {
      name: 'modo-oscuro',
      testMatch: /accesibilidad\.spec\.js/,
      use: { ...devices['Desktop Chrome'], colorScheme: 'dark' },
    },
  ],
  webServer: {
    command: `npx vite --port ${PUERTO} --strictPort`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: !process.env.CI,
    env: { VITE_API_URL: API_FALSA },
    timeout: 60_000,
  },
})
