import type { Locator, TestInfo } from '@playwright/test';
import { Given, When, Then } from '../fixtures';

async function guardarCaptura(elemento: Locator, nombre: string, info: TestInfo) {
  const path = info.outputPath(nombre + '.png');
  await elemento.screenshot({ path });
  await info.attach(nombre, { path, contentType: 'image/png' });
}

Given('que hay una cancha disponible a {int} Bs por hora', async ({ reserva, cancha }, tarifa: number) => {
  await reserva.detalle.abrir(cancha.id, cancha.fecha, cancha.nombre, tarifa);
});

When('el cliente reserva desde {string} hasta {string}', async ({ reserva }, inicio: string, fin: string) => {
  reserva.inicio = inicio;
  reserva.fin = fin;
  await reserva.detalle.reservar(inicio, fin);
});

Then('ve el bloqueo temporal con un total de {int} Bs', async ({ reserva, $testInfo }, total: number) => {
  await reserva.cliente.abrir('Bloqueo temporal');
  await reserva.cliente.verificarHorario(reserva.inicio, reserva.fin);
  await reserva.cliente.verificarImporte('Precio total', total);
  // Las pantallas de reserva cotizan el saldo al llegar tras el anticipo previsto del 25 %.
  reserva.saldoAlLlegar = total * 0.75;
  await reserva.pago.verificarSaldoAlLlegar(reserva.saldoAlLlegar);
  await guardarCaptura(reserva.cliente.tarjeta, '01-bloqueo-temporal', $testInfo);
});

When('envía el comprobante del anticipo desde la pantalla de pago', async ({ reserva }) => {
  await reserva.pago.enviarComprobante();
});

Then('su reserva aparece en validación', async ({ reserva, $testInfo }) => {
  await reserva.cliente.abrir('En validación');
  await guardarCaptura(reserva.cliente.tarjeta, '02-en-validacion', $testInfo);
  const detalle = await reserva.cliente.comprobarDetalle('Reserva pendiente de validación', reserva.saldoAlLlegar);
  await guardarCaptura(detalle, '02-saldo-en-detalle', $testInfo);
});

When('secretaría aprueba ese comprobante en la bandeja de anticipos', async ({ reserva }) => {
  await reserva.secretaria.aprobar(reserva.inicio + ' - ' + reserva.fin);
});

Then('la reserva está confirmada con anticipo de {float} Bs y saldo de {float} Bs',
  async ({ reserva, $testInfo }, anticipo: number, saldo: number) => {
    await reserva.cliente.abrir('Confirmada');
    await reserva.cliente.verificarImporte('Anticipo (25%)', anticipo);
    await reserva.cliente.verificarImporte('Saldo pendiente', saldo);
    await guardarCaptura(reserva.cliente.tarjeta, '03-anticipo-aprobado', $testInfo);
  });

When('secretaría registra el cobro del saldo de {float} Bs en efectivo', async ({ reserva }, saldo: number) => {
  await reserva.secretaria.cobrar(reserva.inicio + ' - ' + reserva.fin, saldo);
});

Then('el cliente ve un saldo pendiente de 0 Bs para esa reserva', async ({ reserva, $testInfo }) => {
  await reserva.cliente.abrir('Confirmada');
  await reserva.cliente.verificarImporte('Saldo pendiente', 0);
  await guardarCaptura(reserva.cliente.tarjeta, '04-saldo-cero', $testInfo);
});

When('secretaría registra la anulación solicitada con un motivo', async ({ reserva }) => {
  await reserva.secretaria.anular(reserva.inicio + ' - ' + reserva.fin);
});

Then('el cliente encuentra esa misma reserva cancelada en su historial', async ({ reserva, cancha, $testInfo }) => {
  const id = await reserva.cliente.abrir('Cancelada');
  await reserva.cliente.verificarHorario(reserva.inicio, reserva.fin);
  await guardarCaptura(reserva.cliente.tarjeta, '05-anulada', $testInfo);
  await $testInfo.attach('Reserva observada', {
    body: JSON.stringify({ id, cancha: cancha.nombre, fecha: cancha.fecha, inicio: reserva.inicio, fin: reserva.fin }),
    contentType: 'application/json',
  });
});
