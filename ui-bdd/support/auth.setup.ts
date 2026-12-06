
import {
  chromium,
  type FullConfig,
} from '@playwright/test';

import {
  mkdirSync,
  rmSync,
} from 'node:fs';

import {
  dirname,
  resolve,
} from 'node:path';

import { loginAdmin } from './auth';

const authFile = resolve(
  __dirname,
  '..',
  '.auth',
  'marcelo-admin.json',
);

export default async function globalSetup(
  config: FullConfig,
) {
  console.log(
    '[GLOBAL SETUP] Preparando sesión administrativa...',
  );

  const baseURL =
    config.projects[0].use.baseURL ||
    'http://localhost:4200';

  mkdirSync(dirname(authFile), {
    recursive: true,
  });

  // Eliminar cualquier sesión anterior.
  rmSync(authFile, {
    force: true,
  });

  const browser = await chromium.launch({
    headless: true,
  });

  try {
    const context = await browser.newContext({
      baseURL,
      locale: 'es-BO',
      timezoneId: 'America/La_Paz',
    });

    const page = await context.newPage();

    // Autenticación única mediante interfaz gráfica.
    await loginAdmin(page);

    // Guardar cookies y localStorage.
    await context.storageState({
      path: authFile,
    });

    console.log(
      '[GLOBAL SETUP] Sesión administrativa guardada.',
    );

    console.log(
      '[GLOBAL SETUP] Los escenarios reutilizarán esta sesión.',
    );
  } catch (error) {
    rmSync(authFile, {
      force: true,
    });

    throw error;
  } finally {
    await browser.close();
  }

  // Eliminar la sesión al finalizar la ejecución.
  return async () => {
    rmSync(authFile, {
      force: true,
    });

    console.log(
      '[GLOBAL TEARDOWN] Sesión temporal eliminada.',
    );
  };
}
