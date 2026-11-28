import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { createBdd, test as base } from 'playwright-bdd';
import { boliviaDate } from '../e2e/data/reservation';
import { desactivarSiActiva, type CanchasScenario } from './support/canchas';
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
  canchas: CanchasScenario;
}

export const test = base.extend<ScenarioFixtures, Sessions>({
  adminApi: [sessionFor('ADMIN'), { scope: 'worker' }],
  clientApi: [sessionFor('CLIENTE'), { scope: 'worker' }],
  secretaryApi: [sessionFor('SECRETARIA'), { scope: 'worker' }],

  complexId: async ({ adminApi }, use) => {
    const complex = await readJson<{ id: number }>(
      adminApi.post('admin/complexes', {
        data: { name: `EC4-${randomUUID()}`, location: 'Pruebas EC4', contactInfo: '70000000' },
      }),
      201,
    );
    try {
      await use(complex.id);
    } finally {
      const response = await adminApi.delete(`admin/complexes/${complex.id}`);
      expect(response.status(), 'Dar de baja el complejo de prueba').toBe(204);
    }
  },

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
      const current = await readJson<{ isActive: boolean }>(adminApi.get(`courts/${court.id}`));
      if (current.isActive) {
        const disabled = await readJson<{ isActive: boolean }>(
          adminApi.patch(`admin/courts/${court.id}/toggle`),
        );
        expect(disabled.isActive, 'Dar de baja la cancha de prueba').toBe(false);
      }
    }
  },

  slot: async ({ adminApi, courtId }, use) => {
    const slot: CourtSlot = { courtId, date: boliviaDate(2), startTime: '10:00', endTime: '11:00' };
    const response = await adminApi.post(`admin/courts/${courtId}/schedules/special`, {
      data: { specificDate: slot.date, openTime: slot.startTime, closeTime: slot.endTime },
    });
    expect(response.status(), 'Preparar la hora ofrecida al cliente').toBe(201);
    await use(slot);
  },

  reservation: async ({ clientApi, secretaryApi, slot }, use, info) => {
    const scenario: ReservationScenario = { slot, balances: [] };
    try {
      await use(scenario);
    } finally {
      try {
        await info.attach('Recorrido de PR-01', {
          body: JSON.stringify(scenario, null, 2),
          contentType: 'application/json',
        });
      } finally {
        if (scenario.id) await releaseReservation(clientApi, secretaryApi, scenario.id);
      }
    }
  },

  // Depende de complexId para que las altas se desactiven antes de dar de baja el complejo.
  canchas: async ({ adminApi, complexId }, use) => {
    const scenario: CanchasScenario = { complexId, creadas: [] };
    try {
      await use(scenario);
    } finally {
      for (const id of scenario.creadas) await desactivarSiActiva(adminApi, id);
    }
  },
});

export const { Given, When, Then } = createBdd(test);
