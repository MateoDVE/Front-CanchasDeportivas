import {
  expect,
  type Page,
} from '@playwright/test';

import process from 'node:process';

export async function loginAdmin(
  page: Page,
): Promise<void> {
  const email = process.env['EC4_ADMIN_EMAIL'];

  const password = process.env['EC4_ADMIN_PASSWORD'];

  if (!email || !password) {
    throw new Error(
      'Faltan las credenciales administrativas en .env.e2e',
    );
  }

  console.log('[AUTH] Abriendo pantalla de login...');

  await page.goto('/login', {
    waitUntil: 'domcontentloaded',
  });

  const emailInput = page.locator('#login-email');

  const passwordInput = page.locator('#login-password');

  const submitButton = page.locator(
    'form button[type="submit"]',
  );

  const errorMessage = page.locator('.bg-rose-50');

  await expect(emailInput).toBeVisible();

  await expect(passwordInput).toBeVisible();

  console.log('[AUTH] Formulario encontrado.');

  const submitLogin = async () => {
    console.log('[AUTH] Completando credenciales...');

    await emailInput.fill(email);

    await passwordInput.fill(password);

    await expect(emailInput).toHaveValue(email);

    await expect(passwordInput).not.toHaveValue('');

    await expect(submitButton).toBeEnabled();

    console.log('[AUTH] Pulsando Iniciar sesión...');

    const [response] = await Promise.all([
      page.waitForResponse(
        (response) =>
          new URL(response.url())
            .pathname.endsWith('/auth/login') &&
          response.request().method() === 'POST',
        {
          timeout: 30_000,
        },
      ),

      submitButton.click(),
    ]);

    console.log(
      `[AUTH] Respuesta del servidor: ${response.status()}`,
    );

    return response;
  };

  let response = await submitLogin();

  if (response.status() === 429) {
    console.log(
      '[AUTH] Límite de solicitudes. Reintento en 61 segundos.',
    );

    await page.waitForTimeout(61_000);

    response = await submitLogin();
  }

  if (!response.ok()) {
    const message = await errorMessage
      .textContent({ timeout: 3000 })
      .catch(() => null);

    throw new Error(
      `Error de autenticación HTTP ${response.status()}: ` +
      (message?.trim() || 'Revisar el backend'),
    );
  }

  expect(
    response.status(),
    'La autenticación administrativa debe devolver HTTP 200',
  ).toBe(200);

  console.log('[AUTH] Verificando redirección...');

  await expect(page).toHaveURL(
    /\/admin(?:[/?#]|$)/,
    {
      timeout: 20_000,
    },
  );

  await expect(
    page.getByRole('button', {
      name: /Complejos & Canchas/,
    }),
  ).toBeVisible();

  const token = await page.evaluate(
    () => localStorage.getItem('access_token'),
  );

  if (!token) {
    throw new Error(
      'El inicio de sesión no dejó un access_token disponible',
    );
  }

  console.log('[AUTH] Inicio de sesión exitoso.');
}
