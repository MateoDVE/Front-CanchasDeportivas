import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { receiptPngBase64 } from '../../e2e/data/reservation';
import { Given, When, Then } from '../fixtures';
import { readJson } from '../support/http';
import { observeBalance, readBalance, reservationId } from '../support/reservation';

Given(
  'que el cliente elige una hora disponible en una cancha a {int} Bs por hora',
  async ({ clientApi, slot }, rate: number) => {
    const court = await readJson<{ pricePerHour: number }>(clientApi.get(`courts/${slot.courtId}`));
    expect(court.pricePerHour).toBe(rate);
    const availability = await readJson(
      clientApi.get(`courts/${slot.courtId}/availability`, {
        params: { date: slot.date },
      }),
    );
    expect(availability).toMatchObject({
      courtId: slot.courtId,
      date: slot.date,
      isOpen: true,
      slots: [
        { startTime: slot.startTime, endTime: '10:30', isAvailable: true },
        { startTime: '10:30', endTime: slot.endTime, isAvailable: true },
      ],
    });
  },
);

When('el cliente reserva esa hora', async ({ clientApi, reservation }) => {
  const created = await readJson<{ reservationId: string; courtId: number }>(
    clientApi.post('reservations', { data: reservation.slot }),
    201,
  );
  expect(created.courtId, 'La reserva corresponde a la cancha de prueba').toBe(
    reservation.slot.courtId,
  );
  reservation.id = created.reservationId;
  assert.ok(reservation.id, 'La API debe identificar la reserva creada.');
});

Then(
  'la reserva queda temporal con {int} Bs pendientes',
  async ({ clientApi, reservation }, total: number) => {
    const balance = await observeBalance(clientApi, reservation);
    expect(balance).toMatchObject({
      status: 'TEMPORAL',
      totalPrice: total,
      totalPaid: 0,
      pendingBalance: total,
    });
  },
);

When('el cliente presenta el comprobante del anticipo', async ({ clientApi, reservation }) => {
  const id = reservationId(reservation);
  const receipt = await readJson<{ paymentId: number; reservationId: string }>(
    clientApi.post(`payments/${id}/receipt`, {
      data: { receiptImageUrl: `data:image/png;base64,${receiptPngBase64}` },
    }),
  );
  expect(receipt.reservationId).toBe(id);
  reservation.advanceId = receipt.paymentId;
});

Then(
  'el anticipo queda pendiente de validación y el saldo sigue en {int} Bs',
  async ({ clientApi, reservation }, total: number) => {
    const balance = await observeBalance(clientApi, reservation);
    expect(balance).toMatchObject({
      status: 'PENDING_VALIDATION',
      totalPaid: 0,
      pendingBalance: total,
    });
    const receipt = await readJson(clientApi.get(`payments/${reservationId(reservation)}/status`));
    expect(receipt).toMatchObject({
      reservationId: balance.reservationId,
      hasPayment: true,
      status: 'COMPROBANTE_ENVIADO',
      paymentType: 'ANTICIPO',
      amount: balance.advanceRequired,
    });
  },
);

When('secretaría valida el anticipo', async ({ secretaryApi, reservation }) => {
  assert.ok(reservation.advanceId, 'Se necesita el comprobante presentado por el cliente.');
  const validated = await readJson(
    secretaryApi.post(`secretary/payments/${reservation.advanceId}/validate`),
  );
  expect(validated).toMatchObject({
    paymentId: reservation.advanceId,
    reservationId: reservationId(reservation),
    paymentStatus: 'VALIDATED',
  });
});

Then(
  'la reserva queda confirmada con {int} Bs pagados y {int} Bs pendientes',
  async ({ clientApi, reservation }, advance: number, remaining: number) => {
    const balance = await observeBalance(clientApi, reservation);
    expect(balance).toMatchObject({
      status: 'CONFIRMED',
      advanceRequired: advance,
      totalPaid: advance,
      pendingBalance: remaining,
    });
  },
);

When('secretaría cobra el saldo pendiente en efectivo', async ({ secretaryApi, reservation }) => {
  const balance = await readBalance(secretaryApi, reservationId(reservation));
  expect(balance.pendingBalance, 'Saldo que se va a cobrar').toBeGreaterThan(0);
  const response = await secretaryApi.post(
    `secretary/reservations/${balance.reservationId}/final-payment`,
    {
      data: { amount: balance.pendingBalance, paymentMethod: 'EFECTIVO' },
    },
  );
  expect(response.status(), 'Registrar el cobro final').toBe(201);
});

Then(
  'quedan pagados los {int} Bs de la reserva y el saldo es cero',
  async ({ clientApi, reservation }, total: number) => {
    const balance = await observeBalance(clientApi, reservation);
    expect(balance).toMatchObject({
      status: 'CONFIRMED',
      totalPrice: total,
      totalPaid: total,
      pendingBalance: 0,
      isFullyPaid: true,
    });
    const detail = await readJson<{ payments: unknown[] }>(
      clientApi.get(`reservations/${balance.reservationId}`),
    );
    expect(detail.payments).toContainEqual(
      expect.objectContaining({
        paymentType: 'SALDO_FINAL',
        paymentMethod: 'EFECTIVO',
        status: 'VALIDATED',
        amount: balance.totalPrice - balance.advanceRequired,
      }),
    );
  },
);

When('el cliente solicita la anulación', async ({ clientApi, reservation }) => {
  const response = await clientApi.post(`reservations/${reservationId(reservation)}/cancel`, {
    data: { reason: 'Solicitud del cliente de prueba EC4' },
  });
  expect(response.status(), 'Anular la reserva pagada').toBe(200);
});

Then('esa misma reserva queda cancelada', async ({ clientApi, reservation }) => {
  const id = reservationId(reservation);
  const status = await readJson(clientApi.get(`reservations/${id}/status`));
  expect(status).toMatchObject({ id, status: 'CANCELLED' });
  const balance = await observeBalance(clientApi, reservation);
  expect(balance).toMatchObject({ status: 'CANCELLED', pendingBalance: 0, isFullyPaid: true });
});
