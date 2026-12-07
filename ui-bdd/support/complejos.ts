import { randomUUID } from 'node:crypto';

import {
  expect,
  type Page,
  type TestInfo,
} from '@playwright/test';

import {
  type ComplexData,
  type ComplexRecord,
  type ComplexCardData,
  createBaseComplex,
  complexCardKey,
  sortedComplexCards,
} from '../data/complejos';

import { ComplejosPage } from '../pages/complejos.page';

export interface ComplexScenarioState {
  original?: ComplexRecord;
  input?: ComplexData;

  before: ComplexCardData[];
  beforeRecords: ComplexRecord[];

  observed?: string;
}

export function createScenarioState(): ComplexScenarioState {
  return {
    before: [],
    beforeRecords: [],
  };
}

export class ComplexTestSupport {
  private readonly apiUrl: string;

  constructor(
    private readonly page: Page,
    private readonly complejos: ComplejosPage,
    private readonly info: TestInfo,
  ) {
    this.apiUrl = (
      process.env['E2E_API_URL'] ||
      'http://localhost:3000/api/v1'
    ).replace(/\/$/, '');
  }

  private async getToken(): Promise<string> {
    const token = await this.page.evaluate(
      () => localStorage.getItem('access_token'),
    );

    if (!token) {
      throw new Error(
        'No existe una sesión administrativa activa',
      );
    }

    return token;
  }

  private async headers() {
    return {
      Authorization: `Bearer ${await this.getToken()}`,
    };
  }

  // ==================================================
  // CONSULTA COMPLEMENTARIA DE IDENTIDADES
  // ==================================================

  async obtenerRegistros(): Promise<ComplexRecord[]> {
    const response = await this.page.request.get(
      `${this.apiUrl}/admin/complexes`,
      {
        headers: await this.headers(),
      },
    );

    expect(
      response.ok(),
      'Debe poder consultarse el conjunto de registros',
    ).toBeTruthy();

    const records = await response.json();

    if (!Array.isArray(records)) {
      throw new Error(
        'La respuesta de complejos no es un arreglo',
      );
    }

    return records;
  }

  // ==================================================
  // PREPARACIÓN DE UN COMPLEJO EXCLUSIVO
  // ==================================================

  
async prepararComplejo(): Promise<ComplexRecord> {
  console.log('[SETUP] Preparando complejo exclusivo...');

  const marker = randomUUID();

  const data = createBaseComplex(marker);

  console.log(
    `[SETUP] Creando complejo: ${data.name}`,
  );

  const response = await this.page.request.post(
    `${this.apiUrl}/admin/complexes`,
    {
      headers: await this.headers(),
      data,
      timeout: 20_000,
    },
  );

  console.log(
    `[SETUP] Respuesta HTTP: ${response.status()}`,
  );

  expect(
    response.status(),
    'Creación del complejo exclusivo de prueba',
  ).toBe(201);

  const body = await response.json();

  const id = Number(body.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(
      'No se recibió un identificador válido',
    );
  }

  const original: ComplexRecord = {
    id,
    ...data,
    isActive: true,
  };

  console.log(`[SETUP] Complejo creado con ID: ${id}`);

  await this.adjuntarJson(
    'complejo-preparado',
    original,
  );

  await this.complejos.recargarListado();

  await this.complejos.verificarTarjeta(
    original,
    true,
  );

  console.log('[SETUP] Complejo visible y preparado.');

  return original;
}


  // ==================================================
  // ESTADO ANTERIOR
  // ==================================================

  async guardarEstadoAnterior(
    state: ComplexScenarioState,
  ): Promise<void> {
    state.before =
      await this.complejos.leerListado();

    state.beforeRecords =
      await this.obtenerRegistros();

    await this.adjuntarJson(
      'estado-anterior',
      state.before,
    );
  }

  // ==================================================
  // COMPROBACIONES DEL INSERT
  // ==================================================

  async verificarAltaGuardada(
    state: ComplexScenarioState,
  ): Promise<void> {
    const input = this.requerirEntrada(state);

    await this.complejos.verificarGuardado();

    await this.complejos.recargarListado();

    await this.complejos.verificarTarjeta(
      input,
      true,
    );

    const expected = [
      ...state.before,
      {
        ...input,
        isActive: true,
      },
    ];

    await this.verificarListado(expected);

    const after = await this.obtenerRegistros();

    const previousIds = new Set(
      state.beforeRecords.map(
        (record) => record.id,
      ),
    );

    const nuevos = after.filter(
      (record) => !previousIds.has(record.id),
    );

    expect(nuevos).toHaveLength(1);

    expect(nuevos[0]).toMatchObject({
      ...input,
      isActive: true,
    });

    state.observed =
      `Alta correcta. ID creado: ${nuevos[0].id}`;

    await this.adjuntarJson(
      'complejo-creado',
      nuevos[0],
    );

    await this.complejos.capturarTarjeta(
      this.info,
      nuevos[0],
      'alta-persistida',
    );
  }

  async verificarAltaRechazada(
    state: ComplexScenarioState,
  ): Promise<void> {
    await this.complejos.verificarRechazo();

    await this.complejos.capturarEvidencia(
      this.info,
      'rechazo-alta',
    );

    await this.complejos.cerrarFormulario();

    await this.complejos.recargarListado();

    await this.verificarListado(state.before);

    await this.verificarRegistrosSinCambios(
      state.beforeRecords,
    );

    state.observed =
      'Rechazo visible. No se creó ningún complejo.';

    await this.complejos.capturarEvidencia(
      this.info,
      'listado-sin-alta-nueva',
    );
  }

  // ==================================================
  // COMPROBACIONES DEL UPDATE
  // ==================================================

  async verificarEdicionGuardada(
    state: ComplexScenarioState,
  ): Promise<void> {
    const original = this.requerirOriginal(state);
    const input = this.requerirEntrada(state);

    await this.complejos.verificarGuardado();

    await this.complejos.recargarListado();

    await this.complejos.verificarTarjeta(
      input,
      true,
    );

    const expected = this.reemplazarTarjeta(
      state.before,
      original,
      {
        ...input,
        isActive: true,
      },
    );

    await this.verificarListado(expected);

    const persisted = await this.buscarPorId(
      original.id,
    );

    expect(persisted).toMatchObject({
      id: original.id,
      ...input,
      isActive: true,
    });

    state.observed =
      `Edición persistida en el mismo ID ${original.id}`;

    await this.adjuntarJson(
      'complejo-actualizado',
      persisted,
    );

    await this.complejos.capturarTarjeta(
      this.info,
      persisted,
      'edicion-persistida',
    );
  }

  
async verificarEdicionRechazada(
  state: ComplexScenarioState,
): Promise<void> {
  const original = this.requerirOriginal(state);

  await this.complejos.verificarRechazo();

  await this.complejos.capturarEvidencia(
    this.info,
    'rechazo-edicion',
  );

  await this.complejos.cerrarFormulario();

  await this.complejos.recargarListado();

  await this.complejos.verificarTarjeta(
    original,
    true,
  );

  await this.verificarListado(state.before);

  await this.verificarRegistrosSinCambios(
    state.beforeRecords,
  );

  const persisted = await this.buscarPorId(
    original.id,
  );

  expect(persisted).toMatchObject({
    ...original,
  });

  state.observed =
    `Edición rechazada. ID ${original.id} conserva sus datos.`;

  await this.adjuntarJson(
    'complejo-original-conservado',
    persisted,
  );

  await this.complejos.capturarTarjeta(
    this.info,
    original,
    'datos-originales-conservados',
  );
}


  // ==================================================
  // COMPROBACIÓN DEL SELECT
  // ==================================================

  async verificarConsulta(
    state: ComplexScenarioState,
  ): Promise<void> {
    const original = this.requerirOriginal(state);

    await this.complejos.verificarTarjeta(
      original,
      true,
    );

    state.observed =
      `Complejo ${original.id} consultado en estado ACTIVO.`;

    await this.complejos.capturarTarjeta(
      this.info,
      original,
      'consulta-complejo',
    );
  }

  // ==================================================
  // COMPROBACIÓN DEL DELETE LÓGICO
  // ==================================================

  async verificarBaja(
    state: ComplexScenarioState,
  ): Promise<void> {
    const original = this.requerirOriginal(state);

    await this.complejos.verificarBajaExitosa();

    await this.complejos.recargarListado();

    await this.complejos.verificarTarjeta(
      original,
      false,
    );

    const expected = this.reemplazarTarjeta(
      state.before,
      original,
      {
        ...original,
        isActive: false,
      },
    );

    await this.verificarListado(expected);

    const persisted = await this.buscarPorId(
      original.id,
    );

    expect(persisted).toMatchObject({
      ...original,
      isActive: false,
    });

    state.observed =
      `Baja lógica correcta. ID ${original.id} INACTIVO.`;

    await this.adjuntarJson(
      'complejo-inactivo',
      persisted,
    );

    await this.complejos.capturarTarjeta(
      this.info,
      original,
      'baja-logica-persistida',
    );
  }

  // ==================================================
  // UTILIDADES DE COMPARACIÓN
  // ==================================================

  private async verificarListado(
    expected: ComplexCardData[],
  ): Promise<void> {
    await expect.poll(
      async () =>
        sortedComplexCards(
          await this.complejos.leerListado(),
        ),
      {
        message:
          'El listado visible debe coincidir con el estado esperado',
      },
    ).toEqual(
      sortedComplexCards(expected),
    );

    await this.adjuntarJson(
      'estado-posterior',
      await this.complejos.leerListado(),
    );
  }

  private async verificarRegistrosSinCambios(
    before: ComplexRecord[],
  ): Promise<void> {
    const after = await this.obtenerRegistros();

    const normalize = (
      records: ComplexRecord[],
    ) =>
      records
        .map((record) => ({
          id: record.id,
          name: record.name,
          location: record.location,
          contactInfo: record.contactInfo,
          isActive: record.isActive,
        }))
        .sort((a, b) => a.id - b.id);

    expect(
      normalize(after),
      'Los registros originales deben conservarse',
    ).toEqual(
      normalize(before),
    );
  }

  private reemplazarTarjeta(
    cards: ComplexCardData[],
    original: ComplexRecord,
    replacement: ComplexCardData,
  ): ComplexCardData[] {
    const result = [...cards];

    const index = result.findIndex(
      (card) =>
        complexCardKey(card) ===
        complexCardKey(original),
    );

    expect(
      index,
      'Debe existir la tarjeta original',
    ).toBeGreaterThanOrEqual(0);

    result[index] = replacement;

    return result;
  }

  private async buscarPorId(
    id: number,
  ): Promise<ComplexRecord> {
    const records = await this.obtenerRegistros();

    const record = records.find(
      (item) => item.id === id,
    );

    if (!record) {
      throw new Error(
        `No se encontró el complejo ${id}`,
      );
    }

    return record;
  }

  requerirOriginal(
    state: ComplexScenarioState,
  ): ComplexRecord {
    if (!state.original) {
      throw new Error(
        'El escenario no preparó un complejo original',
      );
    }

    return state.original;
  }

  private requerirEntrada(
    state: ComplexScenarioState,
  ): ComplexData {
    if (!state.input) {
      throw new Error(
        'El escenario no tiene datos de entrada',
      );
    }

    return state.input;
  }

  async adjuntarJson(
    name: string,
    data: unknown,
  ): Promise<void> {
    await this.info.attach(name, {
      body: JSON.stringify(data, null, 2),
      contentType: 'application/json',
    });
  }

  async adjuntarResultado(
    state: ComplexScenarioState,
  ): Promise<void> {
    await this.adjuntarJson(
      'resultado-observado',
      {
        title: this.info.title,
        original: state.original,
        input: state.input,
        observed: state.observed,
      },
    );
  }
}
