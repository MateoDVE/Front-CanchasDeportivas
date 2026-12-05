import { expect, type Page } from '@playwright/test';
import { revealOnPage } from '../../e2e/helpers/pagination';

export class SecretariaPage {
  constructor(private page: Page, private cancha: string, private fecha: string) {}

  async aprobar(horario: string) {
    await this.page.goto('/secretary');
    await this.page.getByRole('button', { name: /Validación Anticipos/ }).click();
    await this.page.getByLabel('Fecha operativa').fill(this.fecha);
    const fila = this.page.getByRole('row').filter({ hasText: this.cancha })
      .filter({ hasText: this.fecha }).filter({ hasText: horario });
    await revealOnPage(this.page, fila, 'Paginación de anticipos');
    await fila.getByRole('button', { name: 'Aprobar' }).click();
    await this.page.getByRole('button', { name: 'Validar pago' }).click();
    await expect(this.page.getByText(/Comprobante validado.*confirmada/)).toBeVisible();
  }

  private async abrirTurno(horario: string) {
    await this.page.goto('/secretary');
    await this.page.getByLabel('Fecha de inicio').fill(this.fecha);
    await expect(this.page.getByLabel('Fecha de fin')).toHaveValue(this.fecha);
    const tarjeta = this.page.locator('.court-board-card').filter({
      has: this.page.getByRole('heading', { name: this.cancha, exact: true }),
    });
    const turno = tarjeta.locator('.slot-item').filter({ hasText: horario });
    await revealOnPage(this.page, turno, 'Paginación del tablero');
    return turno;
  }

  async cobrar(horario: string, saldo: number) {
    const turno = await this.abrirTurno(horario);
    await turno.getByRole('button', { name: 'Cobrar Saldo' }).click();
    const monto = this.page.getByLabel('Monto a Cobrar (Bs):');
    expect(Number(await monto.inputValue())).toBe(saldo);
    await this.page.getByLabel('Efectivo en Ventanilla').check();
    await this.page.getByRole('button', { name: 'Registrar Cobro' }).click();
    await expect(this.page.getByText(/Pago restante registrado con éxito/)).toBeVisible();
  }

  async anular(horario: string) {
    const turno = await this.abrirTurno(horario);
    await turno.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await this.page.getByLabel('Motivo / Observación').fill('Anulación solicitada por el cliente de prueba.');
    await this.page.getByRole('button', { name: 'Confirmar Cancelación' }).click();
    await expect(this.page.getByText('Reserva cancelada correctamente.')).toBeVisible();
  }
}
