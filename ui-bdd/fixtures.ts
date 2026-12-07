import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { complexTest as base } from './marcelo.fixtures';
import { boliviaDate, demoLogin, type Role } from '../e2e/helpers/app';
import { readJson } from '../ec4/support/http';
import { CanchaDetallePage } from './pages/cancha-detalle.page';
import { MisReservasPage } from './pages/mis-reservas.page';
import { PagoPage } from './pages/pago.page';
import { SecretariaPage } from './pages/secretaria.page';

// QR sintético que codifica la palabra TEST.
const qr = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB0AAAAdAQAAAAB+6FqiAAAAhElEQVR42mP8z8Dwk4mBgYEBQbB81FKzYPz+kH0m45e4/+pMDBwNDEwMzA0MTMxNfAxMP80eMjD8/1T/g+kTnxwDwy/DmxVMv57NZWD6E5PCwPjrYZk6w/9vq38wflCqecXEfmgKA+OXOOvXLAzs/jIsDH9mMzJ+v8M5h/GDspMyIxbLAVXPK8ufVemFAAAAAElFTkSuQmCC';
type Storage = Awaited<ReturnType<BrowserContext['storageState']>>;
type Sesiones = { estados: Record<Role, Storage>; adminApi: APIRequestContext };
type Cancha = { id: number; nombre: string; fecha: string };
type Reserva = {
  detalle: CanchaDetallePage; pago: PagoPage; cliente: MisReservasPage; secretaria: SecretariaPage;
  inicio: string; fin: string; saldoAlLlegar: number;
};

export const test = base.extend<{
  adminPage: Page; secretariaPage: Page; cancha: Cancha; reserva: Reserva;
}, { sesiones: Sesiones }>({
  sesiones: [async ({ browser, playwright }, use, info) => {
    const estados = {} as Record<Role, Storage>;
    let tokenAdmin = '';
    for (const role of ['ADMIN', 'CLIENTE', 'SECRETARIA'] as const) {
      const context = await browser.newContext({ baseURL: info.project.use.baseURL });
      try {
        const token = await demoLogin(await context.newPage(), role);
        estados[role] = await context.storageState();
        if (role === 'ADMIN') tokenAdmin = token;
      } finally {
        await context.close();
      }
    }
    const adminApi = await playwright.request.newContext({
      baseURL: 'http://localhost:3000/api/v1/',
      extraHTTPHeaders: { Authorization: 'Bearer ' + tokenAdmin },
    });
    try {
      await use({ estados, adminApi });
    } finally {
      await adminApi.dispose();
    }
  }, { scope: 'worker', timeout: 150_000 }],

  storageState: async ({ sesiones }, use, info) => {
    await use(info.tags.includes('@complejos') ? sesiones.estados.ADMIN : sesiones.estados.CLIENTE);
  },
  adminPage: async ({ browser, sesiones, baseURL }, use) => {
    const page = await browser.newPage({ baseURL, storageState: sesiones.estados.ADMIN, timezoneId: 'America/La_Paz' });
    try { await use(page); } finally { await page.close(); }
  },
  secretariaPage: async ({ browser, sesiones, baseURL }, use) => {
    const page = await browser.newPage({ baseURL, storageState: sesiones.estados.SECRETARIA, timezoneId: 'America/La_Paz' });
    try { await use(page); } finally { await page.close(); }
  },
  cancha: async ({ sesiones }, use) => {
    const api = sesiones.adminApi;
    const nombre = 'Cancha Mateo ' + randomUUID().slice(0, 8);
    const fecha = boliviaDate(2);
    const complejo = await readJson<{ id: number }>(api.post('admin/complexes', {
      data: { name: 'Complejo ' + nombre, location: 'Cochabamba', contactInfo: '70000000' },
    }), 201);
    const imagen = await api.post(`admin/complexes/${complejo.id}/qr`, { data: { paymentQrUrl: qr } });
    expect(imagen.ok(), 'Preparar el QR del complejo').toBeTruthy();
    const cancha = await readJson<{ id: number }>(api.post('admin/courts', { data: {
      name: nombre, complexId: complejo.id, courtType: 'Futsal', pricePerHour: 100,
    } }), 201);
    await readJson(api.post(`admin/courts/${cancha.id}/schedules/special`, {
      data: { specificDate: fecha, openTime: '08:00', closeTime: '17:00' },
    }), 201);
    await use({ id: cancha.id, nombre, fecha });
  },
  reserva: async ({ page, context, secretariaPage, cancha }, use) => {
    const historial = await context.newPage();
    await use({
      detalle: new CanchaDetallePage(page), pago: new PagoPage(page),
      cliente: new MisReservasPage(historial, cancha.nombre),
      secretaria: new SecretariaPage(secretariaPage, cancha.nombre, cancha.fecha),
      inicio: '', fin: '', saldoAlLlegar: 0,
    });
  },
});

export const { Given, When, Then } = createBdd(test);
