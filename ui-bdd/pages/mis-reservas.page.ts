import { expect, type Locator, type Page } from '@playwright/test';

export class MisReservasPage {
  private id = '';
  readonly tarjeta: Locator;

  constructor(private page: Page, private cancha: string) {
    this.tarjeta = page.locator('.reservation-card').filter({
      has: page.getByRole('heading', { name: cancha, exact: true }),
    });
  }

  async abrir(estado: string) {
    await this.page.goto('/my-reservations');
    if (estado === 'Cancelada') {
      await this.page.getByRole('button', { name: 'Canceladas / Expiradas' }).click();
    }
    await this.page.getByLabel('Buscar cancha o código').fill(this.cancha);
    await expect(this.tarjeta.getByText(estado, { exact: true })).toBeVisible();
    const identificador = this.tarjeta.locator('[title^="ID completo:"]');
    if (!this.id) {
      this.id = (await identificador.getAttribute('title'))?.replace('ID completo: ', '') || '';
      expect(this.id, 'Identificador leído en Mis reservas').not.toEqual('');
    }
    await expect(identificador).toHaveAttribute('title', 'ID completo: ' + this.id);
    return this.id;
  }

  async verificarImporte(campo: string, valor: number) {
    const [entero, centavos] = valor.toFixed(2).split('.');
    const importe = this.tarjeta.locator('.details > div').filter({
      has: this.page.getByText(campo, { exact: true }),
    }).getByRole('strong');
    await expect(importe).toHaveText(new RegExp('^Bs\\s*' + entero + '[.,]' + centavos + '$'));
  }

  async verificarHorario(inicio: string, fin: string) {
    await expect(this.tarjeta.getByText(inicio + ' - ' + fin, { exact: true })).toBeVisible();
  }

  async comprobarDetalle(titulo: string, saldo: number) {
    await this.tarjeta.getByRole('button', { name: 'Ver detalles' }).click();
    await expect(this.page.getByRole('heading', { name: titulo, exact: true })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: this.id.slice(0, 8).toUpperCase(), exact: true })).toBeVisible();
    const importe = this.page.getByText('Saldo pendiente:', { exact: true }).locator('..').locator('strong');
    await expect(importe).toHaveText('Bs ' + saldo);
    return this.page.getByRole('heading', { name: this.id.slice(0, 8).toUpperCase() }).locator('../..');
  }
}
