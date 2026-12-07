import { expect, type Locator, type Page, type Response, type TestInfo } from '@playwright/test';
import {
  CANCHA_LIMITES,
  CANCHA_MENSAJES,
  COMPLEJOS_PRUEBA,
  DEPORTE_VISIBLE,
  PORTADA_PNG,
  formatoTarifa,
  type CanchaEntrada,
  type CanchaFila,
  type CanchaRegistro,
} from '../data/canchas';

/**
 * Page Object de «Complejos & Canchas» › Canchas Deportivas.
 * Encapsula el alta («+ Nueva Cancha»), el ajuste de precio («Ajustar Precio»),
 * la lectura de una fila y la baja lógica («Deshabilitar»).
 */
export class CanchasPage {
  readonly tabComplejos: Locator;
  readonly nuevaCancha: Locator;
  readonly tabla: Locator;
  readonly filas: Locator;

  // Modal de alta
  readonly modalAlta: Locator;
  readonly selectComplejo: Locator;
  readonly inputNombre: Locator;
  readonly selectDeporte: Locator;
  readonly inputTarifa: Locator;
  readonly inputPortada: Locator;
  readonly vistaPrevia: Locator;
  readonly registrar: Locator;
  readonly cancelarAlta: Locator;

  // Modal de precio
  readonly modalPrecio: Locator;
  readonly inputNuevoPrecio: Locator;
  readonly guardarPrecio: Locator;
  readonly cancelarPrecio: Locator;

  // Diálogo de confirmación y avisos
  readonly confirmacion: Locator;
  readonly mensajeError: Locator;
  readonly mensajeExito: Locator;

  /** Orden de la última respuesta GET /admin/courts (coincide con las filas). */
  private ids: number[] = [];

  constructor(readonly page: Page) {
    this.tabComplejos = page.getByRole('button', { name: /Complejos & Canchas/ });
    this.nuevaCancha = page.getByRole('button', { name: '+ Nueva Cancha', exact: true });
    this.tabla = page.locator('table.data-table').filter({ has: page.getByRole('columnheader', { name: 'Tipo de Cancha' }) });
    this.filas = this.tabla.locator('tbody tr');

    this.modalAlta = page.getByRole('dialog', { name: 'Nueva cancha', exact: true });
    this.selectComplejo = this.modalAlta.locator('#court-complex');
    this.inputNombre = this.modalAlta.locator('#court-name');
    this.selectDeporte = this.modalAlta.locator('#court-type');
    this.inputTarifa = this.modalAlta.locator('#court-price');
    this.inputPortada = this.modalAlta.locator('app-court-cover input[type="file"]');
    this.vistaPrevia = this.modalAlta.getByRole('img', { name: 'Vista previa de la portada' });
    this.registrar = this.modalAlta.getByRole('button', { name: 'Registrar Cancha', exact: true });
    this.cancelarAlta = this.modalAlta.getByRole('button', { name: 'Cancelar', exact: true });

    this.modalPrecio = page.locator('.modal-box').filter({ has: page.getByRole('heading', { name: 'Ajustar Precio por Hora' }) });
    this.inputNuevoPrecio = this.modalPrecio.locator('#court-new-price');
    this.guardarPrecio = this.modalPrecio.getByRole('button', { name: 'Guardar Precio', exact: true });
    this.cancelarPrecio = this.modalPrecio.getByRole('button', { name: 'Cancelar', exact: true });

    this.confirmacion = page.locator('dialog[open]');
    this.mensajeError = page.locator('.alert-error');
    this.mensajeExito = page.locator('.alert-success');
  }

  // ==================================================
  // NAVEGACIÓN
  // ==================================================

  private esperarCanchas(): Promise<Response> {
    return this.page.waitForResponse(
      (r) => r.request().method() === 'GET' && new URL(r.url()).pathname.endsWith('/admin/courts'),
      { timeout: 20_000 },
    );
  }

  /** Abre /admin › «Complejos & Canchas» y espera a que la tabla refleje la API. */
  async abrirListado(): Promise<CanchaRegistro[]> {
    await this.page.goto('/admin', { waitUntil: 'domcontentloaded' });
    return this.entrarAPestana();
  }

  /** Recarga el navegador y vuelve a leer la tabla desde el servidor. */
  async recargarListado(): Promise<CanchaRegistro[]> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    return this.entrarAPestana();
  }

  private async entrarAPestana(): Promise<CanchaRegistro[]> {
    await expect(this.tabComplejos).toBeVisible();
    const [response] = await Promise.all([this.esperarCanchas(), this.tabComplejos.click()]);
    expect(response.ok(), 'La carga del listado de canchas debe ser exitosa').toBeTruthy();
    const registros = (await response.json()) as CanchaRegistro[];
    this.ids = registros.map((r) => r.id);
    await expect(this.nuevaCancha).toBeVisible();
    await expect(this.filas).toHaveCount(registros.length);
    return registros;
  }

  // ==================================================
  // ALTA
  // ==================================================

  async abrirFormularioAlta(): Promise<void> {
    await this.nuevaCancha.click();
    await expect(this.modalAlta).toBeVisible();
    await expect(this.modalAlta.getByRole('heading', { name: 'Registrar Nueva Cancha' })).toBeVisible();
    await expect(this.inputNombre).toHaveAttribute('maxlength', String(CANCHA_LIMITES.nombre));
    await expect(this.inputTarifa).toHaveAttribute('min', String(CANCHA_LIMITES.tarifaMinima));
  }

  /** Selecciona complejo y deporte, escribe nombre y tarifa y adjunta la portada opcional. */
  async completarAlta(data: CanchaEntrada): Promise<void> {
    await this.selectComplejo.selectOption({ label: COMPLEJOS_PRUEBA[data.complejo].name });
    await this.inputNombre.fill(data.nombre);
    await this.selectDeporte.selectOption({ label: DEPORTE_VISIBLE[data.deporte] });
    await this.inputTarifa.fill(String(data.tarifa));
    if (data.portada) {
      await this.inputPortada.setInputFiles(PORTADA_PNG);
      // Esperar a que FileReader termine y aparezca la vista previa.
      await expect(this.vistaPrevia).toBeVisible();
      await expect(this.vistaPrevia).toHaveAttribute('src', /^data:image\/png;base64,/);
    } else {
      await expect(this.vistaPrevia).toHaveCount(0);
    }
    await this.verificarValoresAlta(data);
  }

  async verificarValoresAlta(data: CanchaEntrada): Promise<void> {
    await expect(this.selectComplejo.locator('option:checked')).toHaveText(COMPLEJOS_PRUEBA[data.complejo].name);
    await expect(this.inputNombre).toHaveValue(data.nombre);
    await expect(this.selectDeporte.locator('option:checked')).toHaveText(DEPORTE_VISIBLE[data.deporte]);
    await expect(this.inputTarifa).toHaveValue(String(data.tarifa));
  }

  async registrarCancha(): Promise<void> {
    await expect(this.registrar).toBeEnabled();
    await this.registrar.click();
  }

  async verificarAltaExitosa(): Promise<void> {
    await expect(this.mensajeExito).toHaveText(CANCHA_MENSAJES.creada);
    await expect(this.modalAlta).toBeHidden();
  }

  async verificarAltaRechazada(causa: string | RegExp): Promise<void> {
    await expect(this.mensajeError).toBeVisible();
    await expect(this.mensajeError).toHaveText(causa);
    await expect(this.modalAlta).toBeVisible();
  }

  async cerrarAlta(): Promise<void> {
    if (await this.modalAlta.isVisible()) await this.cancelarAlta.click();
    await expect(this.modalAlta).toBeHidden();
  }

  // ==================================================
  // LECTURA DE FILAS
  // ==================================================

  /** Localiza la fila de una cancha por su posición en la respuesta de la API. */
  fila(id: number): Locator {
    const index = this.ids.indexOf(id);
    if (index < 0) throw new Error(`La cancha ${id} no figura en el último listado cargado`);
    return this.filas.nth(index);
  }

  async leerFila(id: number): Promise<CanchaFila> {
    const fila = this.fila(id);
    await expect(fila).toBeVisible();
    const celdas = fila.locator('td');
    return {
      name: (await celdas.nth(0).locator('strong').innerText()).trim(),
      courtType: (await celdas.nth(1).innerText()).trim(),
      price: (await celdas.nth(2).innerText()).trim(),
      status: (await celdas.nth(3).innerText()).trim() as CanchaFila['status'],
      hasImage: (await celdas.nth(0).locator('img').count()) > 0,
    };
  }

  /** Comprueba nombre, deporte, tarifa, estado y (opcionalmente) portada de la fila. */
  async verificarFila(
    id: number,
    esperado: { nombre: string; deporte: string; tarifa: number; activa: boolean; portada?: boolean },
  ): Promise<void> {
    const fila = this.fila(id);
    const celdas = fila.locator('td');
    await expect(celdas.nth(0).locator('strong')).toHaveText(esperado.nombre);
    await expect(celdas.nth(1)).toHaveText(esperado.deporte);
    await expect(celdas.nth(2)).toHaveText(formatoTarifa(esperado.tarifa));
    await expect(celdas.nth(3)).toHaveText(esperado.activa ? 'ACTIVA' : 'INACTIVA');
    if (esperado.portada !== undefined) {
      const img = celdas.nth(0).locator('img');
      if (esperado.portada) {
        await expect(img).toBeVisible();
        await expect(img).toHaveAttribute('src', /^data:image\/png;base64,/);
        await expect(img).toHaveJSProperty('complete', true);
      } else {
        await expect(img).toHaveCount(0);
      }
    }
  }

  // ==================================================
  // AJUSTE DE PRECIO
  // ==================================================

  async abrirAjustePrecio(id: number, nombre: string, tarifaAnterior: number): Promise<void> {
    await this.fila(id).getByRole('button', { name: 'Ajustar Precio' }).click();
    await expect(this.modalPrecio).toBeVisible();
    await expect(this.modalPrecio.locator('strong')).toHaveText(nombre);
    await expect(this.inputNuevoPrecio).toHaveValue(String(tarifaAnterior));
  }

  async escribirNuevoPrecio(valor: number): Promise<void> {
    await this.inputNuevoPrecio.fill(String(valor));
    await expect(this.inputNuevoPrecio).toHaveValue(String(valor));
  }

  async pulsarGuardarPrecio(): Promise<void> {
    await this.guardarPrecio.click();
  }

  async confirmarActualizarPrecio(nombre: string, valor: number): Promise<void> {
    await expect(this.confirmacion.getByRole('heading', { name: CANCHA_MENSAJES.confirmarPrecioTitulo })).toBeVisible();
    await expect(this.confirmacion).toContainText(`${nombre}: el nuevo precio será Bs ${valor} por hora.`);
    await this.confirmacion.getByRole('button', { name: CANCHA_MENSAJES.confirmarPrecioBoton, exact: true }).click();
    await expect(this.confirmacion).toHaveCount(0);
  }

  async verificarPrecioActualizado(nombre: string, valor: number): Promise<void> {
    await expect(this.mensajeExito).toHaveText(`✅ Precio por hora de ${nombre} actualizado a Bs ${valor}.`);
    await expect(this.modalPrecio).toBeHidden();
  }

  async verificarPrecioRechazado(): Promise<void> {
    await expect(this.mensajeError).toHaveText(CANCHA_MENSAJES.precioInvalido);
    await expect(this.confirmacion).toHaveCount(0);
    await expect(this.modalPrecio).toBeVisible();
  }

  async cerrarAjustePrecio(): Promise<void> {
    if (await this.modalPrecio.isVisible()) await this.cancelarPrecio.click();
    await expect(this.modalPrecio).toBeHidden();
  }

  // ==================================================
  // BAJA LÓGICA
  // ==================================================

  async solicitarBaja(id: number): Promise<void> {
    const fila = this.fila(id);
    await expect(fila.locator('.status-badge')).toHaveText('ACTIVA');
    await fila.getByRole('button', { name: 'Deshabilitar', exact: true }).click();
    await expect(this.confirmacion.getByRole('heading', { name: CANCHA_MENSAJES.confirmarEstadoTitulo })).toBeVisible();
  }

  async confirmarBaja(): Promise<void> {
    await this.confirmacion.getByRole('button', { name: CANCHA_MENSAJES.confirmarEstadoBoton, exact: true }).click();
    await expect(this.confirmacion).toHaveCount(0);
    await expect(this.mensajeExito).toHaveText(CANCHA_MENSAJES.estadoActualizado);
  }

  // ==================================================
  // EVIDENCIAS
  // ==================================================

  async capturarPantalla(info: TestInfo, nombre: string): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await info.attach(nombre, {
      body: await this.page.screenshot({ fullPage: true, animations: 'disabled' }),
      contentType: 'image/png',
    });
  }

  async capturarElemento(info: TestInfo, locator: Locator, nombre: string): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await info.attach(nombre, {
      body: await locator.screenshot({ animations: 'disabled' }),
      contentType: 'image/png',
    });
  }

  async capturarFila(info: TestInfo, id: number, nombre: string): Promise<void> {
    await this.capturarElemento(info, this.fila(id), nombre);
  }
}
