import { expect, type Page } from '@playwright/test';
import { sendReceipt } from '../../e2e/helpers/app';

export class PagoPage {
  constructor(private page: Page) {}

  async verificarSaldoAlLlegar(saldo: number) {
    const importe = saldo.toFixed(2).replace('.', '[.,]');
    await expect(this.page.getByText(new RegExp('Saldo pendiente al llegar: Bs\\s*' + importe + '$'))).toBeVisible();
  }

  async enviarComprobante() {
    await expect(this.page.getByText('Bloqueo de horario activo:')).toBeVisible();
    await expect(this.page.getByAltText('Código QR de Pago')).toBeVisible();
    await sendReceipt(this.page);
  }
}
