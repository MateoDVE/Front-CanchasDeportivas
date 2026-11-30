import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { Given, When, Then, test } from '../fixtures';
import {
  buscarPorNombre,
  consultarCancha,
  nombreUnico,
  type Cancha,
  type CanchasScenario,
  type RespuestaObservada,
} from '../support/canchas';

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

/** Devuelve la última respuesta registrada y comprueba su código HTTP. */
function respuestaCon(canchas: CanchasScenario, status: number): RespuestaObservada {
  const respuesta = canchas.respuesta;
  if (!respuesta) throw new Error('El escenario no registró ninguna respuesta HTTP.');
  expect(respuesta.status, JSON.stringify(respuesta.body)).toBe(status);
  return respuesta;
}

function comprobarRechazoPorTarifaCero(canchas: CanchasScenario): void {
  const respuesta = respuestaCon(canchas, 400);
  // El alta describe el campo en español y la edición usa su nombre en el DTO.
  const tarifaPositiva = /(?:precio por hora|pricePerHour).*(?:mayor (?:a|que) (?:0|cero)|positiv)/i;
  expect(respuesta.body, 'El error de validación debe indicar que la tarifa debe ser positiva')
    .toMatchObject({ message: expect.arrayContaining([expect.stringMatching(tarifaPositiva)]) });
}

/** Envía el alta, guarda la respuesta y registra el ID para la limpieza. */
async function registrarAlta(
  api: APIRequestContext,
  canchas: CanchasScenario,
  datos: { name: string; courtType: string; pricePerHour: number },
): Promise<RespuestaObservada> {
  const respuesta = await observar(
    await api.post('admin/courts', { data: { complexId: canchas.complexId, ...datos } }),
  );
  const id = (respuesta.body as Partial<Cancha> | null)?.id;
  if (typeof id === 'number') canchas.creadas.push(id);
  canchas.respuesta = respuesta;
  return respuesta;
}

// ---------------------------------------------------------------------------
// Altas válidas (CA-01, CA-02)
// ---------------------------------------------------------------------------

Given('que el administrador gestiona un complejo de prueba', async ({ canchas }) => {
  expect(canchas.complexId, 'Complejo preparado por la fixture').toBeGreaterThan(0);
});

When(
  'registra la cancha {string} de tipo {string} a {int} Bs por hora',
  async ({ adminApi, canchas }, nombre: string, deporte: string, tarifa: number) => {
    canchas.nombre = nombre;
    await registrarAlta(adminApi, canchas, { name: nombre, courtType: deporte, pricePerHour: tarifa });
  },
);

Then(
  'la cancha {string} queda activa en el complejo con tipo {string} y {int} Bs por hora',
  async ({ adminApi, canchas }, nombre: string, deporte: string, tarifa: number) => {
    const creada = respuestaCon(canchas, 201).body as Cancha;
    const leida = await consultarCancha(adminApi, creada.id);
    await adjuntar(`alta-${nombre}`, { respuesta: creada, lectura: leida });
    expect(leida).toMatchObject({
      id: creada.id,
      complexId: canchas.complexId,
      name: nombre,
      courtType: deporte,
      pricePerHour: tarifa,
      isActive: true,
    });
  },
);

// ---------------------------------------------------------------------------
// Alta rechazada (CA-03)
// ---------------------------------------------------------------------------

Given(
  'que el complejo de prueba no tiene una cancha con un nombre exclusivo',
  async ({ adminApi, canchas }) => {
    canchas.nombre = nombreUnico();
    const previa = await buscarPorNombre(adminApi, canchas.complexId, canchas.nombre);
    expect(previa, `${canchas.nombre} no debe existir antes del alta`).toBeUndefined();
  },
);

When(
  'intenta registrar esa cancha de tipo {string} a {int} Bs por hora',
  async ({ adminApi, canchas }, deporte: string, tarifa: number) => {
    const nombre = canchas.nombre;
    if (!nombre) throw new Error('Falta el nombre exclusivo del escenario.');
    const respuesta = await registrarAlta(adminApi, canchas, {
      name: nombre,
      courtType: deporte,
      pricePerHour: tarifa,
    });
    await adjuntar('CA-03-intento', {
      complexId: canchas.complexId,
      nombre,
      precioEnviado: tarifa,
      http: respuesta.status,
      respuesta: respuesta.body,
    });
  },
);

Then('el alta se rechaza y el complejo sigue sin esa cancha', async ({ adminApi, canchas }) => {
  comprobarRechazoPorTarifaCero(canchas);
  const nombre = canchas.nombre ?? '';
  const posterior = await buscarPorNombre(adminApi, canchas.complexId, nombre);
  await adjuntar('CA-03-listado-posterior', {
    complexId: canchas.complexId,
    nombre,
    encontrada: posterior ?? null,
  });
  expect(posterior, `${nombre} no debe registrarse`).toBeUndefined();
});

// ---------------------------------------------------------------------------
// Ediciones válidas (CA-04, CA-05)
// ---------------------------------------------------------------------------

Given(
  'que el administrador tiene una cancha registrada en su complejo',
  async ({ adminApi, courtId, canchas }) => {
    const antes = await consultarCancha(adminApi, courtId);
    expect(antes).toMatchObject({ id: courtId, complexId: canchas.complexId });
  },
);

When(
  'cambia el nombre de esa cancha a {string}',
  async ({ adminApi, courtId, canchas }, nombre: string) => {
    canchas.respuesta = await observar(
      await adminApi.put(`admin/courts/${courtId}`, { data: { name: nombre } }),
    );
  },
);

Then(
  'la cancha se llama {string} y conserva su complejo',
  async ({ adminApi, courtId, canchas }, nombre: string) => {
    respuestaCon(canchas, 200);
    const despues = await consultarCancha(adminApi, courtId);
    await adjuntar('CA-04-lectura-posterior', despues);
    expect(despues).toMatchObject({ id: courtId, name: nombre, complexId: canchas.complexId });
  },
);

When(
  'cambia la tarifa de esa cancha a {int} Bs por hora',
  async ({ adminApi, courtId, canchas }, precio: number) => {
    canchas.respuesta = await observar(
      await adminApi.put(`admin/courts/${courtId}`, { data: { pricePerHour: precio } }),
    );
  },
);

Then(
  'la cancha muestra una tarifa de {int} Bs por hora',
  async ({ adminApi, courtId, canchas }, tarifa: number) => {
    respuestaCon(canchas, 200);
    const despues = await consultarCancha(adminApi, courtId);
    await adjuntar('CA-05-lectura-posterior', despues);
    expect(despues).toMatchObject({ id: courtId, pricePerHour: tarifa });
  },
);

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
  async ({ adminApi, courtId, canchas }, precio: number) => {
    const respuesta = await observar(
      await adminApi.put(`admin/courts/${courtId}`, { data: { pricePerHour: precio } }),
    );
    canchas.respuesta = respuesta;
    await adjuntar('CA-06-intento', {
      id: courtId,
      precioEnviado: precio,
      http: respuesta.status,
      respuesta: respuesta.body,
    });
  },
);

Then(
  'la cancha conserva su tarifa de {int} Bs por hora',
  async ({ adminApi, courtId, canchas }, tarifa: number) => {
    comprobarRechazoPorTarifaCero(canchas);
    const despues = await consultarCancha(adminApi, courtId);
    await adjuntar('CA-06-tarifa-posterior', {
      id: despues.id,
      tarifaObservada: despues.pricePerHour,
    });
    expect(despues).toMatchObject({ id: courtId, pricePerHour: tarifa });
  },
);

// ---------------------------------------------------------------------------
// Consulta en el listado administrativo (CA-07)
// ---------------------------------------------------------------------------

When('consulta el listado administrativo de canchas', async ({ adminApi, canchas }) => {
  canchas.respuesta = await observar(await adminApi.get('admin/courts'));
});

Then(
  'la cancha aparece en el listado con su complejo, tipo {string} y {int} Bs por hora',
  async ({ courtId, canchas }, deporte: string, tarifa: number) => {
    const listado = respuestaCon(canchas, 200).body as Cancha[];
    const fila = listado.find((c) => c.id === courtId);
    await adjuntar('CA-07-fila', { courtId, totalListado: listado.length, fila: fila ?? null });
    expect(fila, `La cancha ${courtId} debe figurar en el listado`).toBeDefined();
    expect(fila).toMatchObject({
      id: courtId,
      complexId: canchas.complexId,
      courtType: deporte,
      pricePerHour: tarifa,
    });
  },
);

// ---------------------------------------------------------------------------
// Baja lógica con toggle (CA-08)
// ---------------------------------------------------------------------------

Given('que el administrador tiene una cancha activa', async ({ adminApi, courtId }) => {
  const antes = await consultarCancha(adminApi, courtId);
  await adjuntar('CA-08-estado-antes', { id: antes.id, isActive: antes.isActive });
  expect(antes).toMatchObject({ id: courtId, isActive: true });
});

When('cambia una sola vez el estado de esa cancha', async ({ adminApi, courtId, canchas }) => {
  canchas.respuesta = await observar(await adminApi.patch(`admin/courts/${courtId}/toggle`));
});

Then('la cancha queda inactiva', async ({ adminApi, courtId, canchas }) => {
  respuestaCon(canchas, 200);
  const despues = await consultarCancha(adminApi, courtId);
  await adjuntar('CA-08-estado-despues', { id: despues.id, isActive: despues.isActive });
  expect(despues).toMatchObject({ id: courtId, isActive: false });
});
