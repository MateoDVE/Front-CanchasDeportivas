import { expect, type APIResponse } from '@playwright/test';
import { Given, When, Then, test } from '../fixtures';
import { consultarCancha, type RespuestaObservada } from '../support/canchas';

/** Adjunta un JSON al reporte del escenario. */
async function adjuntar(nombre: string, datos: unknown): Promise<void> {
  await test.info().attach(nombre, {
    body: JSON.stringify(datos, null, 2),
    contentType: 'application/json',
  });
}

async function observar(respuesta: APIResponse): Promise<RespuestaObservada> {
  const texto = await respuesta.text();
  let body: unknown = texto;
  try {
    body = JSON.parse(texto);
  } catch {
    // La respuesta no es JSON; se conserva como texto.
  }
  return { status: respuesta.status(), body };
}

// ---------------------------------------------------------------------------
// Tarifa de una cancha existente (CA-06)
// ---------------------------------------------------------------------------

Given(
  'que el administrador tiene una cancha con una tarifa de {int} Bs por hora',
  async ({ adminApi, courtId }, tarifa: number) => {
    const antes = await consultarCancha(adminApi, courtId);
    expect(antes).toMatchObject({ id: courtId, pricePerHour: tarifa });
  },
);

When(
  'intenta cambiar la tarifa de esa cancha a {int} Bs por hora',
  async ({ adminApi, courtId }, precio: number) => {
    const respuesta = await observar(
      await adminApi.put(`admin/courts/${courtId}`, { data: { pricePerHour: precio } }),
    );
    await adjuntar('CA-06-intento', {
      id: courtId,
      precioEnviado: precio,
      http: respuesta.status,
      respuesta: respuesta.body,
    });
    expect(respuesta.status, 'La API rechaza la tarifa').toBe(400);
  },
);

Then(
  'la cancha conserva su tarifa de {int} Bs por hora',
  async ({ adminApi, courtId }, tarifa: number) => {
    const despues = await consultarCancha(adminApi, courtId);
    await adjuntar('CA-06-tarifa-posterior', {
      id: despues.id,
      tarifaObservada: despues.pricePerHour,
    });
    expect(despues).toMatchObject({ id: courtId, pricePerHour: tarifa });
  },
);
