
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';

import { Given, When, Then } from '../fixtures';

import {
  COMPLEXES_PATH,
  type ComplexRecord,
  type ComplexInput,
  complexScenarioId,
  listComplexes,
  readComplex,
  complexExistsAtLocation,
  rememberCreatedComplex,
} from '../support/complex';

/* =========================================================
 * INSERT - CO-01 y CO-02
 * Registro válido de complejos deportivos
 * ========================================================= */

Given(
  'que el administrador dispone de una sesión autenticada',
  async ({ adminApi }) => {
    // La fixture adminApi ya realizó la autenticación.
    // Verificamos que la sesión tenga acceso administrativo.
    const response = await adminApi.get(COMPLEXES_PATH);

    expect(
      response.status(),
      'El administrador debe tener acceso al listado de complejos',
    ).toBe(200);
  },
);

When(
  'registra un complejo con nombre {string}, ubicación {string} y contacto {string}',
  async (
    { adminApi, complexScenario },
    name: string,
    location: string,
    contactInfo: string,
  ) => {
    const input: ComplexInput = {
      name,
      location,
      contactInfo,
    };

    complexScenario.input = input;

    const response = await adminApi.post(COMPLEXES_PATH, {
      data: input,
    });

    complexScenario.responseStatus = response.status();

    // Guardar el ID antes de comprobar el resultado esperado
    // permite limpiar el registro si una aserción posterior falla.
    if (response.ok()) {
      const created = (await response.json()) as { id: number };

      rememberCreatedComplex(complexScenario, created.id);
    }
  },
);

Then(
  'el registro del complejo responde con código HTTP {int}',
  async ({ complexScenario }, expectedStatus: number) => {
    expect(
      complexScenario.responseStatus,
      'Código HTTP del registro del complejo',
    ).toBe(expectedStatus);
  },
);

Then(
  'el complejo registrado conserva los datos enviados y está activo',
  async ({ adminApi, complexScenario }) => {
    const id = complexScenarioId(complexScenario);

    assert.ok(
      complexScenario.input,
      'Deben existir los datos enviados durante el registro',
    );

    const observed = await readComplex(adminApi, id);

    complexScenario.observed = observed;

    expect(observed).toMatchObject({
      id,
      ...complexScenario.input,
      isActive: true,
    });
  },
);

/* =========================================================
 * INSERT - CO-03
 * Registro inválido con nombre vacío
 * ========================================================= */

Given(
  'que el administrador dispone de una ubicación exclusiva sin complejos registrados',
  async ({ adminApi, complexScenario }) => {
    const location = `EC4-${randomUUID()}`;

    complexScenario.exclusiveLocation = location;

    const exists = await complexExistsAtLocation(
      adminApi,
      location,
    );

    complexScenario.locationExistsBefore = exists;

    expect(
      exists,
      'La ubicación exclusiva no debe existir antes de la prueba',
    ).toBe(false);
  },
);

When(
  'intenta registrar un complejo con nombre vacío y los demás datos válidos',
  async ({ adminApi, complexScenario }) => {
    assert.ok(
      complexScenario.exclusiveLocation,
      'Se necesita una ubicación exclusiva para CO-03',
    );

    const input: ComplexInput = {
      name: '',
      location: complexScenario.exclusiveLocation,
      contactInfo: '70000003',
    };

    complexScenario.input = input;

    const response = await adminApi.post(COMPLEXES_PATH, {
      data: input,
    });

    complexScenario.responseStatus = response.status();

    // Consultamos incluso si el servidor devuelve un error.
    // Esto permite detectar una creación parcial inesperada.
    const complexes = await listComplexes(adminApi);

    const unexpectedRecords = complexes.filter(
      (complex) => complex.location === input.location,
    );

    complexScenario.locationExistsAfter =
      unexpectedRecords.length > 0;

    // Registrar cualquier alta inesperada para su limpieza.
    for (const complex of unexpectedRecords) {
      rememberCreatedComplex(complexScenario, complex.id);
    }
  },
);

Then(
  'no existe ningún complejo registrado con la ubicación exclusiva',
  async ({ adminApi, complexScenario }) => {
    assert.ok(
      complexScenario.exclusiveLocation,
      'Se necesita la ubicación exclusiva del escenario',
    );

    const exists = await complexExistsAtLocation(
      adminApi,
      complexScenario.exclusiveLocation,
    );

    complexScenario.locationExistsAfter = exists;

    expect(
      exists,
      'El registro inválido no debe producir un alta parcial',
    ).toBe(false);
  },
);

/* =========================================================
 * PREPARACIÓN COMPARTIDA - CO-04, CO-05, CO-06 y CO-08
 * ========================================================= */

Given(
  'que el administrador tiene un complejo activo registrado',
  async ({ adminApi, complexId, complexScenario }) => {
    complexScenario.id = complexId;

    const original = await readComplex(adminApi, complexId);

    complexScenario.original = original;

    expect(original).toMatchObject({
      id: complexId,
      isActive: true,
    });
  },
);

/* =========================================================
 * UPDATE - CO-04
 * Actualización válida del nombre
 * ========================================================= */

When(
  'actualiza el nombre del complejo a {string}',
  async ({ adminApi, complexScenario }, name: string) => {
    const id = complexScenarioId(complexScenario);

    complexScenario.updateInput = { name };

    const response = await adminApi.put(
      `${COMPLEXES_PATH}/${id}`,
      {
        data: complexScenario.updateInput,
      },
    );

    complexScenario.responseStatus = response.status();
  },
);

Then(
  'la actualización del complejo responde con código HTTP {int}',
  async ({ complexScenario }, expectedStatus: number) => {
    expect(
      complexScenario.responseStatus,
      'Código HTTP de la actualización del complejo',
    ).toBe(expectedStatus);
  },
);

Then(
  'el complejo conserva su identificador y presenta el nombre {string}',
  async ({ adminApi, complexScenario }, expectedName: string) => {
    const id = complexScenarioId(complexScenario);

    assert.ok(
      complexScenario.original,
      'Se necesitan los datos originales del complejo',
    );

    const observed = await readComplex(adminApi, id);

    complexScenario.observed = observed;

    expect(observed).toMatchObject({
      id,
      name: expectedName,
      location: complexScenario.original.location,
      contactInfo: complexScenario.original.contactInfo,
      isActive: true,
    });
  },
);

/* =========================================================
 * UPDATE - CO-05
 * Actualización válida de la ubicación
 * ========================================================= */

When(
  'actualiza la ubicación del complejo a {string}',
  async ({ adminApi, complexScenario }, location: string) => {
    const id = complexScenarioId(complexScenario);

    complexScenario.updateInput = { location };

    const response = await adminApi.put(
      `${COMPLEXES_PATH}/${id}`,
      {
        data: complexScenario.updateInput,
      },
    );

    complexScenario.responseStatus = response.status();
  },
);

Then(
  'el complejo presenta la ubicación {string} y conserva su nombre original',
  async (
    { adminApi, complexScenario },
    expectedLocation: string,
  ) => {
    const id = complexScenarioId(complexScenario);

    assert.ok(
      complexScenario.original,
      'Se necesita conservar el estado original del complejo',
    );

    const observed = await readComplex(adminApi, id);

    complexScenario.observed = observed;

    expect(observed).toMatchObject({
      id,
      name: complexScenario.original.name,
      location: expectedLocation,
      contactInfo: complexScenario.original.contactInfo,
      isActive: true,
    });
  },
);

/* =========================================================
 * UPDATE - CO-06
 * Actualización inválida con nombre vacío
 * ========================================================= */

When(
  'intenta actualizar el nombre del complejo con un valor vacío',
  async ({ adminApi, complexScenario }) => {
    const id = complexScenarioId(complexScenario);

    assert.ok(
      complexScenario.original,
      'Se necesitan los datos anteriores a la modificación',
    );

    complexScenario.updateInput = {
      name: '',
    };

    const response = await adminApi.put(
      `${COMPLEXES_PATH}/${id}`,
      {
        data: complexScenario.updateInput,
      },
    );

    complexScenario.responseStatus = response.status();

    // Capturar el estado posterior incluso si el código HTTP
    // resulta diferente al esperado.
    complexScenario.observed = await readComplex(adminApi, id);
  },
);

Then(
  'el complejo conserva su nombre original después del rechazo',
  async ({ adminApi, complexScenario }) => {
    const id = complexScenarioId(complexScenario);

    assert.ok(
      complexScenario.original,
      'El nombre original debe estar almacenado',
    );

    const observed = await readComplex(adminApi, id);

    complexScenario.observed = observed;

    expect(
      observed.name,
      'El nombre debe permanecer intacto después del rechazo',
    ).toBe(complexScenario.original.name);

    expect(observed).toMatchObject({
      id,
      name: complexScenario.original.name,
      location: complexScenario.original.location,
      contactInfo: complexScenario.original.contactInfo,
      isActive: complexScenario.original.isActive,
    });
  },
);

/* =========================================================
 * SELECT - CO-07
 * Consulta de un complejo registrado
 * ========================================================= */

Given(
  'que el administrador tiene un complejo registrado con datos conocidos',
  async ({ adminApi, complexId, complexScenario }) => {
    complexScenario.id = complexId;

    const original = await readComplex(adminApi, complexId);

    complexScenario.original = original;

    expect(original).toMatchObject({
      id: complexId,
      location: 'Pruebas EC4',
      contactInfo: '70000000',
      isActive: true,
    });

    expect(original.name).toMatch(/^EC4-/);
  },
);

When(
  'consulta el listado administrativo de complejos deportivos',
  async ({ adminApi, complexScenario }) => {
    const response = await adminApi.get(COMPLEXES_PATH);

    complexScenario.responseStatus = response.status();

    if (response.ok()) {
      const complexes = (await response.json()) as ComplexRecord[];

      const id = complexScenarioId(complexScenario);

      // Conservar únicamente el registro propio como evidencia.
      complexScenario.listedComplexes = complexes.filter(
        (complex) => complex.id === id,
      );
    }
  },
);

Then(
  'la consulta de complejos responde con código HTTP {int}',
  async ({ complexScenario }, expectedStatus: number) => {
    expect(
      complexScenario.responseStatus,
      'Código HTTP de la consulta administrativa',
    ).toBe(expectedStatus);
  },
);

Then(
  'el complejo preparado aparece por su identificador con los datos originales',
  async ({ complexScenario }) => {
    const id = complexScenarioId(complexScenario);

    assert.ok(
      complexScenario.original,
      'Se necesita el complejo preparado antes de la consulta',
    );

    assert.ok(
      complexScenario.listedComplexes,
      'Debe existir una respuesta del listado administrativo',
    );

    const observed = complexScenario.listedComplexes.find(
      (complex) => complex.id === id,
    );

    assert.ok(
      observed,
      `El listado administrativo debe contener el complejo ${id}`,
    );

    complexScenario.observed = observed;

    expect(observed).toMatchObject({
      id,
      name: complexScenario.original.name,
      location: complexScenario.original.location,
      contactInfo: complexScenario.original.contactInfo,
      isActive: complexScenario.original.isActive,
    });
  },
);

/* =========================================================
 * DELETE - CO-08
 * Baja lógica de un complejo deportivo
 * ========================================================= */

When(
  'da de baja ese complejo',
  async ({ adminApi, complexScenario }) => {
    const id = complexScenarioId(complexScenario);

    const response = await adminApi.delete(
      `${COMPLEXES_PATH}/${id}`,
    );

    complexScenario.responseStatus = response.status();
  },
);

Then(
  'la baja del complejo responde con código HTTP {int}',
  async ({ complexScenario }, expectedStatus: number) => {
    expect(
      complexScenario.responseStatus,
      'Código HTTP de la baja lógica del complejo',
    ).toBe(expectedStatus);
  },
);

Then(
  'el complejo figura como inactivo en administración',
  async ({ adminApi, complexScenario }) => {
    const id = complexScenarioId(complexScenario);

    assert.ok(
      complexScenario.original,
      'Se necesita el estado original del complejo',
    );

    const observed = await readComplex(adminApi, id);

    complexScenario.observed = observed;

    expect(observed).toMatchObject({
      id,
      name: complexScenario.original.name,
      location: complexScenario.original.location,
      contactInfo: complexScenario.original.contactInfo,
      isActive: false,
    });
  },
);
