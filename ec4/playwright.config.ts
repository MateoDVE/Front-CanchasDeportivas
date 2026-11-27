import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const envFile = resolve(__dirname, '../.env.e2e');
if (existsSync(envFile)) loadEnvFile(envFile);

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['fixtures.ts', 'steps/**/*.steps.ts'],
  outputDir: '.generated',
  language: 'es',
});

const artifacts = resolve(__dirname, 'artifacts');
const apiUrl = process.env['E2E_API_URL'] || 'http://localhost:3000/api/v1';

export default defineConfig({
  testDir,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  captureGitInfo: { commit: true, diff: false },
  outputDir: resolve(artifacts, 'test-results'),
  reporter: [
    ['list'],
    ['html', { outputFolder: resolve(artifacts, 'html'), open: 'never' }],
    ['json', { outputFile: resolve(artifacts, 'results.json') }],
  ],
  use: { baseURL: apiUrl.replace(/\/+$/, '') + '/' },
});
