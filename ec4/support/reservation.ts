import assert from 'node:assert/strict';
import { expect, type APIRequestContext } from '@playwright/test';
import { readJson } from './http';

export interface CourtSlot {
  courtId: number;
  date: string;
  startTime: string;
  endTime: string;
}

interface Balance {
  reservationId: string;
  status: string;
  totalPrice: number;
  advanceRequired: number;
  totalPaid: number;
  pendingBalance: number;
  isFullyPaid: boolean;
}

export interface ReservationScenario {
  slot: CourtSlot;
  id?: string;
  advanceId?: number;
  balances: Balance[];
}

export function reservationId(scenario: ReservationScenario): string {
  assert.ok(scenario.id, 'Primero se debe crear la reserva del escenario.');
  return scenario.id;
}

export async function readBalance(api: APIRequestContext, id: string) {
  const balance = await readJson<Balance>(api.get(`reservations/${id}/balance`));
  expect(balance.reservationId).toBe(id);
  return balance;
}

export async function observeBalance(client: APIRequestContext, scenario: ReservationScenario) {
  const balance = await readBalance(client, reservationId(scenario));
  scenario.balances.push(balance);
  return balance;
}

export async function releaseReservation(
  client: APIRequestContext,
  secretary: APIRequestContext,
  id: string,
) {
  const { status } = await readJson<{ status: string }>(client.get(`reservations/${id}/status`));
  if (!['TEMPORAL', 'PENDING_VALIDATION', 'CONFIRMED'].includes(status)) return;

  const data = { reason: 'Cierre de la reserva de prueba EC4' };
  if (status === 'PENDING_VALIDATION') {
    const detail = await readJson<{ payments: { id: number; status: string }[] }>(
      client.get(`reservations/${id}`),
    );
    const pending = detail.payments.find((payment) => payment.status === 'PENDING');
    if (pending) {
      // El rechazo del comprobante también cancela la reserva.
      const rejected = await secretary.post(`secretary/payments/${pending.id}/reject`, { data });
      expect(rejected.status(), 'Cerrar el comprobante propio').toBe(200);
      return;
    }
  }
  const cancelled = await client.post(`reservations/${id}/cancel`, { data });
  expect(cancelled.status(), 'Liberar la reserva propia').toBe(200);
}
