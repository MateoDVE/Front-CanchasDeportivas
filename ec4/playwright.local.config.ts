import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';
import ec4 from './playwright.config';

const port = 3104;
const origin = `http://127.0.0.1:${port}`;
const entryPoint = resolve(
  __dirname,
  '../../Back-CanchasDeportivas/dist/main.js'
);

export default defineConfig(ec4, {
  metadata: { entorno: 'API Nest local con repositorios en memoria' },
  use: { baseURL: `${origin}/api/v1/` },
  webServer: {
    command: `"${process.execPath}" "${entryPoint}"`,
    // Nest busca .env en el directorio de trabajo. Este arranque utiliza sus repositorios en memoria.
    cwd: __dirname,
    env: {
      NODE_ENV: 'test',
      PORT: String(port),
      JWT_SECRET: randomBytes(32).toString('hex'),
      SUPABASE_URL: '',
      SUPABASE_SERVICE_ROLE_KEY: '',
      SUPABASE_ANON_KEY: '',
      RESEND_API_KEY: '',
    },
    url: origin,
    reuseExistingServer: false,
  },
});
