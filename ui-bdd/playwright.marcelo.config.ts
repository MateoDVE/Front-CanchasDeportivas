import {
  defineConfig,
  devices,
} from '@playwright/test';

import {
  defineBddConfig,
} from 'playwright-bdd';

import {
  existsSync,
} from 'node:fs';

import {
  resolve,
} from 'node:path';

import process from 'node:process';

// ======================================================
// VARIABLES DE ENTORNO
// ======================================================

const envFile = resolve(
  process.cwd(),
  '.env.e2e',
);

if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

// ======================================================
// CONFIGURACIÓN BDD
// ======================================================

const testDir = defineBddConfig({
  features: './features/complejos.feature',

  steps: [
    './marcelo.fixtures.ts',
    './steps/complejos.steps.ts',
  ],

  outputDir: './.features-gen-marcelo',

  language: 'es',

  verbose: true,
});

// ======================================================
// RUTAS DE EVIDENCIAS Y AUTENTICACIÓN
// ======================================================

const artifactsDir = resolve(
  __dirname,
  'artifacts',
  'marcelo',
);

const authFile = resolve(
  __dirname,
  '.auth',
  'marcelo-admin.json',
);

// ======================================================
// CONFIGURACIÓN PLAYWRIGHT
// ======================================================

export default defineConfig({
  testDir,

  globalSetup: resolve(
    __dirname,
    'support',
    'auth.setup.ts',
  ),

  fullyParallel: false,

  workers: 1,

  retries: 0,

  timeout: 150_000,

  expect: {
    timeout: 15_000,
  },

  outputDir: resolve(
    artifactsDir,
    'results',
  ),

  reporter: [
    ['list'],

    [
      'html',
      {
        outputFolder: resolve(
          artifactsDir,
          'html',
        ),

        open: 'never',
      },
    ],

    [
      'json',
      {
        outputFile: resolve(
          artifactsDir,
          'results.json',
        ),
      },
    ],
  ],

  use: {
    baseURL:
      process.env['E2E_BASE_URL'] ||
      'http://localhost:4200',

    timezoneId: 'America/La_Paz',

    locale: 'es-BO',

    trace: 'retain-on-failure',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',

    headless: true,

    browserName: 'chromium',

    // Reutilizar la sesión administrativa.
    storageState: authFile,
  },

  projects: [
    {
      name: 'chromium',

      use: {
        ...devices['Desktop Chrome'],

        browserName: 'chromium',
      },
    },
  ],
});
