import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

// ======================================================
// Suite UI de Robert · CRUD de Canchas (CA-I, CA-U, CA-S, CA-D)
// Levanta su propio backend en memoria y su propio Angular para que
// las altas, ajustes y bajas no afecten datos compartidos.
// ======================================================

const frontend = resolve(__dirname, '..');
const artifactsDir = resolve(__dirname, 'artifacts', 'robert');
const angular = process.env['ROBERT_BASE_URL'] || 'http://localhost:4217';

const testDir = defineBddConfig({
  features: './features/canchas.feature',
  steps: ['./fixtures.ts', './steps/canchas.steps.ts'],
  outputDir: './.features-gen-robert',
  language: 'es',
});

const channel = process.env['E2E_CHANNEL'] || (existsSync('/usr/bin/google-chrome') ? 'chrome' : undefined);

export default defineConfig({
  testDir,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 12_000 },
  outputDir: resolve(artifactsDir, 'results'),
  reporter: [
    ['list'],
    ['html', { outputFolder: resolve(artifactsDir, 'html'), open: 'never' }],
    ['json', { outputFile: resolve(artifactsDir, 'results.json') }],
  ],
  use: {
    baseURL: angular,
    locale: 'es-BO',
    timezoneId: 'America/La_Paz',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{
    name: 'chromium',
    use: {
      ...devices['Desktop Chrome'],
      ...(channel ? { channel } : {}),
    },
  }],
  webServer: process.env['ROBERT_BASE_URL']
    ? undefined
    : [
        {
          // Backend NestJS con repositorios en memoria y cuentas de demostración.
          command: `"${process.execPath}" "${resolve(frontend, '../back-canchas-deportivas/dist/main.js')}"`,
          cwd: __dirname,
          url: 'http://localhost:3000',
          reuseExistingServer: false,
          env: {
            NODE_ENV: 'test', PORT: '3000', JWT_SECRET: randomBytes(32).toString('hex'),
            SUPABASE_URL: '', SUPABASE_ANON_KEY: '', SUPABASE_SERVICE_ROLE_KEY: '', RESEND_API_KEY: '',
            EC4_ADMIN_PASSWORD: '', EC4_SECRETARIA_PASSWORD: '', EC4_CLIENTE_PASSWORD: '',
          },
        },
        {
          command: `"${process.execPath}" node_modules/@angular/cli/bin/ng.js serve --host localhost --port 4217`,
          cwd: frontend,
          url: angular,
          reuseExistingServer: false,
          timeout: 180_000,
          env: { NG_CLI_ANALYTICS: 'false' },
        },
      ],
});
