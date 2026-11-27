import { setTimeout as delay } from 'node:timers/promises';
import type {
  APIRequest,
  APIRequestContext,
  PlaywrightWorkerArgs,
  WorkerFixture,
} from '@playwright/test';
import type { Role } from '../../e2e/helpers/app';

function accountFor(role: Role) {
  const email = process.env[`EC4_${role}_EMAIL`];
  const password = process.env[`EC4_${role}_PASSWORD`];
  if (!email || !password) {
    throw new Error(`Completa EC4_${role}_EMAIL y EC4_${role}_PASSWORD en .env.e2e.`);
  }
  return { email, password };
}

async function login(request: APIRequest, baseURL: string, role: Role): Promise<string> {
  const data = accountFor(role);
  const guest = await request.newContext({ baseURL });
  try {
    const signIn = () => guest.post('auth/login', { data });
    let response = await signIn();
    if (response.status() === 429) {
      // El backend limita el login por IP durante un minuto.
      await delay(60_000);
      response = await signIn();
    }
    if (response.status() !== 200) {
      throw new Error(`Login de ${role}: HTTP ${response.status()}.`);
    }
    const { user, accessToken } = await response.json();
    if (user?.role !== role || typeof accessToken !== 'string' || !accessToken) {
      throw new Error(`SportReserva no devolvió una sesión de ${role}.`);
    }
    return accessToken;
  } finally {
    await guest.dispose();
  }
}

export function sessionFor(role: Role): WorkerFixture<APIRequestContext, PlaywrightWorkerArgs> {
  return async ({ playwright }, use, info) => {
    if (process.env['E2E_RUN'] !== 'true') {
      throw new Error('Configura E2E_RUN=true en .env.e2e para ejecutar contra la API de pruebas.');
    }
    const baseURL = info.project.use.baseURL;
    if (!baseURL)
      throw new Error('Falta la dirección de la API en la configuración de Playwright.');
    const token = await login(playwright.request, baseURL, role);
    const api = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    try {
      await use(api);
    } finally {
      await api.dispose();
    }
  };
}
