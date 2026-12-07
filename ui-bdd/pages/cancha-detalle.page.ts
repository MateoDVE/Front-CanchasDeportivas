import { expect, type Page } from '@playwright/test';
import { openCourt, selectRange } from '../../e2e/helpers/app';

export class CanchaDetallePage {
  constructor(private page: Page) {}

  async abrir(id: number, fecha: string, nombre: string, tarifa: number) {
    await openCourt(this.page, id, fecha);
    await expect(this.page.getByRole('heading', { name: nombre, exact: true })).toBeVisible();
    await expect(this.page.getByText(`Bs ${tarifa}`, { exact: true }).first()).toBeVisible();
  }

  async reservar(inicio: string, fin: string) {
    await selectRange(this.page, inicio, fin);
    await this.page.getByRole('button', { name: 'Continuar con la reserva', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Pagar anticipo' })).toBeVisible();
  }
}
