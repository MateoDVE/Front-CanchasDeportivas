
import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { createBdd, test as base } from 'playwright-bdd';
import { boliviaDate } from '../e2e/data/reservation';

import {
  deactivateTestComplex,
  type ComplexScenario,
} from './support/complex';

import {
  desactivarSiActiva,
  type CanchasScenario,
} from './support/canchas';

import { readJson } from './support/http';

import {
  releaseReservation,
  type CourtSlot,
  type ReservationScenario,
} from './support/reservation';

import { sessionFor } from './support/session';

interface Sessions {
  adminApi: APIRequestContext;
  clientApi: APIRequestContext;
  secretaryApi: APIRequestContext;
}

interface ScenarioFixtures {
  complexId: number;
  courtId: number;
  slot: CourtSlot;
  reservation: ReservationScenario;
  complexScenario: ComplexScenario;
  canchas: CanchasScenario;
}

export const test = base.extend<ScenarioFixtures, Sessions>({
  // Sesiones compartidas por trabajador.
  adminApi: [sessionFor('ADMIN'), { scope: 'worker' }],
  clientApi: [sessionFor('CLIENTE'), { scope: 'worker' }],
  secretaryApi: [sessionFor('SECRETARIA'), { scope: 'worker' }],

  // Complejo independiente para cada escenario.
  complexId: async ({ adminApi }, use) => {
    const complex = await readJson<{ id: number }>(
      adminApi.post('admin/complexes', {
        data: {
          name: `EC4-${randomUUID()}`,
          location: 'Pruebas EC4',
          contactInfo: '70000000',
        },
      }),
      201,
    );

    try {
      await use(complex.id);
    } finally {
      await deactivateTestComplex(adminApi, complex.id);
    }
  },

  // Cancha independiente asociada al complejo de prueba.
  courtId: async ({ adminApi, complexId }, use) => {
    const court = await readJson<{ id: number }>(
      adminApi.post('admin/courts', {
        data: {
          complexId,
          name: `Cancha EC4-${complexId}`,
          courtType: 'Futsal',
          pricePerHour: 100,
        },
      }),
      201,
    );

    try {
      await use(court.id);
    } finally {
      await desactivarSiActiva(adminApi, court.id);
    }
  },

  // Horario exclusivo utilizado por PR-01.
  slot: async ({ adminApi, courtId }, use) => {
    const slot: CourtSlot = {
      courtId,
      date: boliviaDate(2),
      startTime: '10:00',
      endTime: '11:00',
    };

    const response = await adminApi.post(
      `admin/courts/${courtId}/schedules/special`,
      {
        data: {
          specificDate: slot.date,
          openTime: slot.startTime,
          closeTime: slot.endTime,
        },
      },
    );

    expect(
      response.status(),
      'Preparar la hora ofrecida al cliente',
    ).toBe(201);

    await use(slot);
  },

  // Contexto del proceso principal implementado por Mateo.
  reservation: async (
    { clientApi, secretaryApi, slot },
    use,
    info,
  ) => {
    const scenario: ReservationScenario = {
      slot,
      balances: [],
    };

    try {
      await use(scenario);
    } finally {
      try {
        await info.attach('Recorrido de PR-01', {
          body: JSON.stringify(scenario, null, 2),
          contentType: 'application/json',
        });
      } finally {
        if (scenario.id) {
          await releaseReservation(
            clientApi,
            secretaryApi,
            scenario.id,
          );
        }
      }
    }
  },

  // Contexto del CRUD de complejos implementado por Marcelo.
  complexScenario: async ({ adminApi }, use, info) => {
    const scenario: ComplexScenario = {
      createdIds: [],
    };

    try {
      await use(scenario);
    } finally {
      try {
        await info.attach('Evidencia del CRUD de complejos', {
          body: JSON.stringify(scenario, null, 2),
          contentType: 'application/json',
        });
      } finally {
        const cleanupErrors: unknown[] = [];

        for (const id of scenario.createdIds) {
          try {
            await deactivateTestComplex(adminApi, id);
          } catch (error) {
            cleanupErrors.push(error);
          }
        }

        if (cleanupErrors.length > 0) {
          throw new AggregateError(
            cleanupErrors,
            'Error al limpiar los complejos de prueba',
          );
        }
      }
    }
  },

  // Contexto del CRUD de canchas implementado por Robert.
  // Depende de complexId para limpiar las canchas
  // antes de desactivar el complejo asociado.
  canchas: async ({ adminApi, complexId }, use) => {
    const scenario: CanchasScenario = {
      complexId,
      creadas: [],
    };

    try {
      await use(scenario);
    } finally {
      for (const id of scenario.creadas) {
        await desactivarSiActiva(adminApi, id);
      }
    }
  },
});

export const { Given, When, Then } = createBdd(test);
