import {
  expect,
  type Locator,
  type Page,
  type TestInfo,
} from '@playwright/test';

import {
  COMPLEX_LIMITS,
  COMPLEX_MESSAGES,
  type ComplexData,
  type ComplexCardData,
} from '../data/complejos';

export class ComplejosPage {
  readonly page: Page;

  readonly tabComplejos: Locator;
  readonly nuevoComplejo: Locator;
  readonly listado: Locator;
  readonly tarjetas: Locator;

  readonly formulario: Locator;
  readonly nombre: Locator;
  readonly ubicacion: Locator;
  readonly contacto: Locator;

  readonly guardar: Locator;
  readonly cancelar: Locator;

  readonly mensajeError: Locator;
  readonly mensajeExito: Locator;

  constructor(page: Page) {
    this.page = page;

    this.tabComplejos = page.getByRole('button', {
      name: /Complejos & Canchas/,
    });

    this.nuevoComplejo = page.getByRole('button', {
      name: '+ Nuevo Complejo',
      exact: true,
    });

    this.listado = page.locator('.complexes-grid');

    this.tarjetas = this.listado.locator(
      '.complex-card',
    );

    this.formulario = page.getByRole('dialog', {
      name: 'Complejo deportivo',
      exact: true,
    });

    this.nombre = this.formulario.locator(
      '#complex-name',
    );

    this.ubicacion = this.formulario.locator(
      '#complex-address',
    );

    this.contacto = this.formulario.locator(
      '#complex-phone',
    );

    this.guardar = this.formulario.getByRole(
      'button',
      {
        name: 'Guardar complejo',
        exact: true,
      },
    );

    this.cancelar = this.formulario.getByRole(
      'button',
      {
        name: 'Cancelar',
        exact: true,
      },
    );

    this.mensajeError = page.locator('.alert-error');

    this.mensajeExito = page.locator(
      '.alert-success',
    );
  }

  // ==================================================
  // NAVEGACIÓN
  // ==================================================

  
async abrirListado(): Promise<void> {
  console.log('[POM] Abriendo panel administrativo...');

  await this.page.goto('/admin', {
    waitUntil: 'domcontentloaded',
  });

  await expect(this.tabComplejos).toBeVisible();

  console.log('[POM] Abriendo Complejos & Canchas...');

  const [response] = await Promise.all([
    this.esperarCargaComplejos(),
    this.tabComplejos.click(),
  ]);

  expect(
    response.ok(),
    'La carga del listado debe ser exitosa',
  ).toBeTruthy();

  const registros = await response.json();

  if (!Array.isArray(registros)) {
    throw new Error(
      'El listado de complejos no devolvió un arreglo',
    );
  }

  console.log(
    `[POM] Complejos encontrados: ${registros.length}`,
  );

  await expect(this.listado).toBeAttached();

  await expect(this.nuevoComplejo).toBeVisible();

  await expect(this.tarjetas).toHaveCount(
    registros.length,
  );

  console.log('[POM] Listado preparado correctamente.');
}


  
private esperarCargaComplejos() {
  return this.page.waitForResponse(
    (response) => {
      const pathname = new URL(
        response.url(),
      ).pathname;

      return (
        response.request().method() === 'GET' &&
        pathname.endsWith('/admin/complexes')
      );
    },
    {
      timeout: 20_000,
    },
  );
}


  
async recargarListado(): Promise<void> {
  console.log('[POM] Recargando listado...');

  await this.page.reload({
    waitUntil: 'domcontentloaded',
  });

  await expect(this.tabComplejos).toBeVisible();

  const [response] = await Promise.all([
    this.esperarCargaComplejos(),
    this.tabComplejos.click(),
  ]);

  expect(
    response.ok(),
    'La recarga del listado debe ser exitosa',
  ).toBeTruthy();

  const registros = await response.json();

  if (!Array.isArray(registros)) {
    throw new Error(
      'Respuesta inesperada al recargar complejos',
    );
  }

  await expect(this.listado).toBeAttached();

  await expect(this.nuevoComplejo).toBeVisible();

  await expect(this.tarjetas).toHaveCount(
    registros.length,
  );

  console.log(
    `[POM] Listado recargado: ${registros.length} complejos.`,
  );
}


  // ==================================================
  // FORMULARIO DE CREACIÓN
  // ==================================================

  async abrirFormularioNuevo(): Promise<void> {
    await this.nuevoComplejo.click();

    await expect(this.formulario).toBeVisible();

    await expect(
      this.formulario.getByRole('heading', {
        name: 'Crear complejo',
        exact: true,
      }),
    ).toBeVisible();
  }

  // ==================================================
  // FORMULARIO DE EDICIÓN
  // ==================================================

  async abrirFormularioEdicion(
    data: ComplexData,
  ): Promise<void> {
    const tarjeta = this.localizarTarjeta(data);

    await expect(tarjeta).toHaveCount(1);

    await tarjeta.getByRole('button', {
      name: 'Editar',
      exact: true,
    }).click();

    await expect(this.formulario).toBeVisible();

    await expect(
      this.formulario.getByRole('heading', {
        name: 'Editar complejo',
        exact: true,
      }),
    ).toBeVisible();

    await this.verificarValoresFormulario(data);
  }

  // ==================================================
  // CONTROLES DEL FORMULARIO
  // ==================================================

  async verificarLimitesFormulario(): Promise<void> {
    await expect(this.nombre).toHaveAttribute(
      'maxlength',
      String(COMPLEX_LIMITS.name),
    );

    await expect(this.ubicacion).toHaveAttribute(
      'maxlength',
      String(COMPLEX_LIMITS.location),
    );

    await expect(this.contacto).toHaveAttribute(
      'maxlength',
      String(COMPLEX_LIMITS.contactInfo),
    );

    await expect(this.nombre).toHaveAttribute(
      'required',
      '',
    );

    await expect(this.ubicacion).toHaveAttribute(
      'required',
      '',
    );

    await expect(this.contacto).toHaveAttribute(
      'required',
      '',
    );
  }

  async completarFormulario(
    data: ComplexData,
  ): Promise<void> {
    await this.verificarLimitesFormulario();

    await this.nombre.fill(data.name);

    await this.ubicacion.fill(data.location);

    await this.contacto.fill(data.contactInfo);

    await this.verificarValoresFormulario(data);
  }

  async verificarValoresFormulario(
    data: ComplexData,
  ): Promise<void> {
    await expect(this.nombre).toHaveValue(
      data.name,
    );

    await expect(this.ubicacion).toHaveValue(
      data.location,
    );

    await expect(this.contacto).toHaveValue(
      data.contactInfo,
    );
  }

  async guardarFormulario(): Promise<void> {
    await expect(this.guardar).toBeEnabled();

    await this.guardar.click();
  }

  async cerrarFormulario(): Promise<void> {
    if (await this.formulario.isVisible()) {
      await this.cancelar.click();
    }

    await expect(this.formulario).toBeHidden();
  }

  // ==================================================
  // VALIDACIONES DE RESULTADO
  // ==================================================

  async verificarGuardado(): Promise<void> {
    await expect(this.mensajeExito).toHaveText(
      COMPLEX_MESSAGES.saved,
    );

    await expect(this.formulario).toBeHidden();
  }

  async verificarRechazo(): Promise<void> {
    await expect(this.mensajeError).toBeVisible();

    await expect(this.mensajeError).toHaveText(
      COMPLEX_MESSAGES.required,
    );

    await expect(this.formulario).toBeVisible();
  }

  // ==================================================
  // LOCALIZACIÓN DE TARJETAS
  // ==================================================

  localizarTarjeta(
    data: ComplexData,
  ): Locator {
    return this.tarjetas
      .filter({
        has: this.page
          .locator('.complex-card-header h3')
          .filter({
            hasText: this.textoExacto(data.name),
          }),
      })
      .filter({
        has: this.page
          .locator('.complex-card-header small')
          .filter({
            hasText: this.textoExacto(data.location),
          }),
      })
      .filter({
        has: this.page
          .locator('.complex-body p')
          .filter({
            hasText: this.textoExacto(
              `📞 Tel: ${data.contactInfo || 'No registrado'}`,
            ),
          }),
      });
  }

  private textoExacto(value: string): RegExp {
    const escaped = value.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&',
    );

    return new RegExp(`^\\s*${escaped}\\s*$`);
  }

  async verificarTarjeta(
    data: ComplexData,
    active = true,
  ): Promise<void> {
    const tarjeta = this.localizarTarjeta(data)
      .filter({
        has: this.page
          .locator('.status-badge')
          .filter({
            hasText: this.textoExacto(
              active ? 'ACTIVO' : 'INACTIVO',
            ),
          }),
      });

    await expect(tarjeta.first()).toBeVisible();

    await expect(
      tarjeta.first().locator(
        '.complex-card-header h3',
      ),
    ).toHaveText(data.name);

    await expect(
      tarjeta.first().locator(
        '.complex-card-header small',
      ),
    ).toHaveText(data.location);

    await expect(
      tarjeta.first().locator('.complex-body p').first(),
    ).toHaveText(
      `📞 Tel: ${data.contactInfo || 'No registrado'}`,
    );

    await expect(
      tarjeta.first().locator('.status-badge'),
    ).toHaveText(
      active ? 'ACTIVO' : 'INACTIVO',
    );
  }

  // ==================================================
  // CAPTURA DEL ESTADO DEL LISTADO
  // ==================================================

  
async leerListado(): Promise<ComplexCardData[]> {
  await expect(this.listado).toBeAttached();

  return this.tarjetas.evaluateAll(
    (cards) =>
      cards.map((card) => {
        const name =
          card.querySelector(
            '.complex-card-header h3',
          )?.textContent?.trim() ?? '';

        const location =
          card.querySelector(
            '.complex-card-header small',
          )?.textContent?.trim() ?? '';

        const contactText =
          card.querySelector(
            '.complex-body p',
          )?.textContent?.trim() ?? '';

        const contactInfo = contactText
          .replace(/^📞\s*Tel:\s*/u, '')
          .trim();

        const status =
          card.querySelector(
            '.status-badge',
          )?.textContent?.trim() ?? '';

        if (
          status !== 'ACTIVO' &&
          status !== 'INACTIVO'
        ) {
          throw new Error(
            `Estado desconocido: ${status}`,
          );
        }

        return {
          name,
          location,
          contactInfo,
          isActive: status === 'ACTIVO',
        };
      }),
  );
}


  // ==================================================
  // BAJA LÓGICA
  // ==================================================

  async solicitarBaja(
    data: ComplexData,
  ): Promise<void> {
    const tarjeta = this.localizarTarjeta(data);

    await expect(tarjeta).toHaveCount(1);

    await expect(
      tarjeta.locator('.status-badge'),
    ).toHaveText('ACTIVO');

    await tarjeta.getByRole('button', {
      name: 'Deshabilitar',
      exact: true,
    }).click();

    await expect(
      this.page.getByText(
        COMPLEX_MESSAGES.confirmationTitle,
        { exact: true },
      ),
    ).toBeVisible();
  }

  async confirmarBaja(): Promise<void> {
    await this.page.getByRole('button', {
      name: COMPLEX_MESSAGES.confirmationButton,
      exact: true,
    }).click();
  }

  async verificarBajaExitosa(): Promise<void> {
    await expect(this.mensajeExito).toHaveText(
      COMPLEX_MESSAGES.statusUpdated,
    );
  }

  // ==================================================
  // EVIDENCIAS
  // ==================================================

  async capturarEvidencia(
    info: TestInfo,
    name: string,
  ): Promise<void> {
    await info.attach(name, {
      body: await this.page.screenshot({
        fullPage: true,
        animations: 'disabled',
      }),
      contentType: 'image/png',
    });
  }

  async capturarTarjeta(
    info: TestInfo,
    data: ComplexData & { id: number },
    name: string,
  ): Promise<void> {
    const tarjeta = this.localizarTarjeta(data).and(this.page.getByTestId('complejo-' + data.id));
    await expect(tarjeta).toHaveCount(1);

    await expect(tarjeta).toBeVisible();

    await info.attach(name + '-id-' + data.id, {
      body: await tarjeta.screenshot({
        animations: 'disabled',
      }),
      contentType: 'image/png',
    });
  }
}
