import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const frontend = resolve(__dirname, '..');
const output = resolve(__dirname, 'artifacts');
const angular = 'http://localhost:4216';
const probeHost = process.env['UI_BDD_PROBE_HOST'] || 'localhost';
const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['fixtures.ts', 'steps/**/*.steps.ts'],
  outputDir: '.generated',
  language: 'es',
});

export default defineConfig({
  testDir,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 12_000 },
  outputDir: resolve(output, 'test-results'),
  reporter: process.argv.includes('--list') ? 'list' : [
    ['list'],
    ['html', { outputFolder: resolve(output, 'html'), open: 'never' }],
    ['json', { outputFile: resolve(output, 'resultados.json') }],
  ],
  use: { baseURL: angular, locale: 'es-BO', timezoneId: 'America/La_Paz', screenshot: 'only-on-failure' },
  webServer: [
    {
      // La URL de desarrollo de Angular apunta al puerto 3000. El proceso propio evita usar datos compartidos.
      command: `"${process.execPath}" "${resolve(frontend, '../back-canchas-deportivas/dist/main.js')}"`,
      cwd: __dirname,
      url: 'http://' + probeHost + ':3000',
      reuseExistingServer: false,
      env: {
        NODE_ENV: 'test', PORT: '3000', JWT_SECRET: randomBytes(32).toString('hex'),
        SUPABASE_URL: '', SUPABASE_ANON_KEY: '', SUPABASE_SERVICE_ROLE_KEY: '', RESEND_API_KEY: '',
        EC4_ADMIN_PASSWORD: '', EC4_SECRETARIA_PASSWORD: '', EC4_CLIENTE_PASSWORD: '',
      },
    },
    {
      command: `"${process.execPath}" node_modules/@angular/cli/bin/ng.js serve --host localhost --port 4216`,
      cwd: frontend,
      url: 'http://' + probeHost + ':4216',
      reuseExistingServer: false,
      timeout: 120_000,
      env: { NG_CLI_ANALYTICS: 'false' },
    },
  ],
});
