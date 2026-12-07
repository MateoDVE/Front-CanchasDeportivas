import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext, type TestInfo } from '@playwright/test';
import {
  CANCHA_MENSAJES,
  COMPLEJOS_PRUEBA,
  DEPORTE_VISIBLE,
  type CanchaEntrada,
  type CanchaRegistro,
  type ComplejoCodigo,
} from '../data/canchas';
import { CanchasPage } from '../pages/canchas.page';

export interface CanchaEstado {
  complejos: Partial<Record<ComplejoCodigo, number>>;
  entrada?: CanchaEntrada;
  original?: CanchaRegistro;
  nuevaTarifa?: number;
  antes: CanchaRegistro[];
  observado?: string;
}

export const crearEstado = (): CanchaEstado => ({ complejos: {}, antes: [] });

/**
 * Preparación y comprobaciones complementarias. La API solo se usa para
 * preparar precondiciones (complejos, cancha con tarifa previa) y para
 * identificar el registro creado; las acciones evaluadas pasan por la UI.
 */
export class CanchaSupport {
  constructor(
    private readonly api: APIRequestContext,
    private readonly canchas: CanchasPage,
    private readonly info: TestInfo,
  ) {}

  // ==================================================
  // PRECONDICIONES
  // ==================================================

  async asegurarComplejos(estado: CanchaEstado): Promise<void> {
    const respuesta = await this.api.get('admin/complexes');
    expect(respuesta.ok(), 'Consultar complejos').toBeTruthy();
    const existentes = (await respuesta.json()) as { id: number; name: string; isActive: boolean }[];
    for (const codigo of ['Norte', 'Sur'] as const) {
      const datos = COMPLEJOS_PRUEBA[codigo];
      let complejo = existentes.find((c) => c.name === datos.name && c.isActive);
      if (!complejo) {
        const creado = await this.api.post('admin/complexes', { data: datos });
        expect(creado.status(), `Preparar ${datos.name}`).toBe(201);
        complejo = await creado.json();
      }
      estado.complejos[codigo] = complejo!.id;
    }
    await this.adjuntarJson('complejos-preparados', estado.complejos);
  }

  async prepararCancha(estado: CanchaEstado, tarifa: number): Promise<CanchaRegistro> {
    await this.asegurarComplejos(estado);
    const nombre = `Cancha Robert ${randomUUID().slice(0, 8)}`;
    const respuesta = await this.api.post('admin/courts', {
      data: { name: nombre, complexId: estado.complejos.Norte, courtType: 'Futsal', pricePerHour: tarifa },
    });
    expect(respuesta.status(), 'Preparar cancha exclusiva').toBe(201);
    const creada = (await respuesta.json()) as CanchaRegistro;
    const original = await this.buscarPorId(creada.id);
    expect(original).toMatchObject({ name: nombre, pricePerHour: tarifa, isActive: true });
    estado.original = original;
    await this.adjuntarJson('cancha-preparada', original);
    return original;
  }

  async listar(): Promise<CanchaRegistro[]> {
    const respuesta = await this.api.get('admin/courts');
    expect(respuesta.ok(), 'Consultar canchas').toBeTruthy();
    return (await respuesta.json()) as CanchaRegistro[];
  }

  async buscarPorId(id: number): Promise<CanchaRegistro> {
    const cancha = (await this.listar()).find((c) => c.id === id);
    if (!cancha) throw new Error(`No se encontró la cancha ${id}`);
    return { ...cancha, pricePerHour: Number(cancha.pricePerHour) };
  }

  // ==================================================
  // INSERT
  // ==================================================

  async verificarAltaGuardada(estado: CanchaEstado): Promise<void> {
    const entrada = this.requerir(estado.entrada, 'entrada');
    await this.canchas.verificarAltaExitosa();
    const despues = await this.canchas.recargarListado();
    const previos = new Set(estado.antes.map((c) => c.id));
    const nuevas = despues.filter((c) => !previos.has(c.id));
    expect(nuevas, 'Debe existir exactamente una cancha nueva').toHaveLength(1);
    const nueva = nuevas[0];
    expect(nueva).toMatchObject({
      name: entrada.nombre,
      courtType: entrada.deporte,
      complexId: estado.complejos[entrada.complejo],
      isActive: true,
    });
    expect(Number(nueva.pricePerHour)).toBe(entrada.tarifa);
    expect(nueva.images?.length ?? 0).toBe(entrada.portada ? 1 : 0);

    await this.canchas.verificarFila(nueva.id, {
      nombre: entrada.nombre,
      deporte: DEPORTE_VISIBLE[entrada.deporte],
      tarifa: entrada.tarifa,
      activa: true,
      portada: entrada.portada,
    });
    estado.observado =
      `Alta visible: ID ${nueva.id} en ${COMPLEJOS_PRUEBA[entrada.complejo].name}, ` +
      `nombre «${entrada.nombre}», ${DEPORTE_VISIBLE[entrada.deporte]}, Bs ${entrada.tarifa}/hr, ACTIVA` +
      (entrada.portada ? ', con portada.' : ', sin portada.');
    await this.adjuntarJson('cancha-creada', { ...nueva, images: nueva.images?.map((i) => i.slice(0, 40) + '…') });
    await this.canchas.capturarFila(this.info, nueva.id, 'fila-alta-persistida');
    await this.canchas.capturarPantalla(this.info, 'listado-con-alta');
  }

  async verificarAltaRechazada(estado: CanchaEstado): Promise<void> {
    const entrada = this.requerir(estado.entrada, 'entrada');
    const causa = entrada.nombre.trim() === '' ? CANCHA_MENSAJES.nombreRequerido : CANCHA_MENSAJES.tarifaInvalidaServidor;
    await this.canchas.verificarAltaRechazada(causa);
    const aviso = (await this.canchas.mensajeError.innerText()).trim();
    await this.canchas.capturarPantalla(this.info, 'rechazo-alta');
    await this.canchas.cerrarAlta();
    const despues = await this.canchas.recargarListado();
    expect(despues.map((c) => c.id).sort(), 'No debe crearse ninguna cancha').toEqual(estado.antes.map((c) => c.id).sort());
    estado.observado = `Rechazo visible: «${aviso}». Listado sin altas nuevas (${despues.length} canchas).`;
    await this.canchas.capturarPantalla(this.info, 'listado-sin-alta-nueva');
  }

  // ==================================================
  // UPDATE
  // ==================================================

  async verificarAjusteGuardado(estado: CanchaEstado): Promise<void> {
    const original = this.requerir(estado.original, 'original');
    const nueva = this.requerir(estado.nuevaTarifa, 'nuevaTarifa');
    await this.canchas.verificarPrecioActualizado(original.name, nueva);
    await this.canchas.recargarListado();
    await this.canchas.verificarFila(original.id, { nombre: original.name, deporte: 'Futsal', tarifa: nueva, activa: true });
    const persistida = await this.buscarPorId(original.id);
    expect(persistida.pricePerHour).toBe(nueva);
    estado.observado = `Misma cancha ID ${original.id}: Bs ${original.pricePerHour}/hr → Bs ${nueva}/hr tras recargar.`;
    await this.adjuntarJson('cancha-actualizada', persistida);
    await this.canchas.capturarFila(this.info, original.id, 'fila-tarifa-nueva');
  }

  async verificarAjusteRechazado(estado: CanchaEstado): Promise<void> {
    const original = this.requerir(estado.original, 'original');
    await this.canchas.verificarPrecioRechazado();
    await this.canchas.capturarPantalla(this.info, 'aviso-precio-invalido');
    await this.canchas.cerrarAjustePrecio();
    await this.canchas.recargarListado();
    await this.canchas.verificarFila(original.id, {
      nombre: original.name, deporte: 'Futsal', tarifa: original.pricePerHour, activa: true,
    });
    const persistida = await this.buscarPorId(original.id);
    expect(persistida.pricePerHour, 'La tarifa anterior debe conservarse').toBe(original.pricePerHour);
    estado.observado =
      `Aviso «${CANCHA_MENSAJES.precioInvalido}». Tras recargar, ID ${original.id} sigue en Bs ${original.pricePerHour}/hr.`;
    await this.adjuntarJson('cancha-tarifa-conservada', persistida);
    await this.canchas.capturarFila(this.info, original.id, 'fila-tarifa-conservada');
  }

  // ==================================================
  // SELECT / DELETE
  // ==================================================

  async verificarConsulta(estado: CanchaEstado): Promise<void> {
    const original = this.requerir(estado.original, 'original');
    await this.canchas.verificarFila(original.id, {
      nombre: original.name, deporte: 'Futsal', tarifa: original.pricePerHour, activa: true,
    });
    const fila = await this.canchas.leerFila(original.id);
    estado.observado = `Fila ID ${original.id}: ${fila.name} · ${fila.courtType} · ${fila.price} · ${fila.status}.`;
    await this.adjuntarJson('fila-consultada', fila);
    await this.canchas.capturarFila(this.info, original.id, 'consulta-cancha');
  }

  async verificarBaja(estado: CanchaEstado): Promise<void> {
    const original = this.requerir(estado.original, 'original');
    await this.canchas.recargarListado();
    await this.canchas.verificarFila(original.id, {
      nombre: original.name, deporte: 'Futsal', tarifa: original.pricePerHour, activa: false,
    });
    await expect(this.canchas.fila(original.id).getByRole('button', { name: 'Habilitar', exact: true })).toBeVisible();
    const persistida = await this.buscarPorId(original.id);
    expect(persistida.isActive).toBe(false);
    estado.observado = `Baja lógica: ID ${original.id} pasó de ACTIVA a INACTIVA tras recargar (el registro se conserva).`;
    await this.adjuntarJson('cancha-inactiva', persistida);
    await this.canchas.capturarFila(this.info, original.id, 'baja-logica-inactiva');
  }

  // ==================================================
  // UTILIDADES
  // ==================================================

  private requerir<T>(valor: T | undefined, nombre: string): T {
    if (valor === undefined) throw new Error(`El escenario no preparó «${nombre}»`);
    return valor;
  }

  async adjuntarJson(nombre: string, datos: unknown): Promise<void> {
    await this.info.attach(nombre, { body: JSON.stringify(datos, null, 2), contentType: 'application/json' });
  }

  async adjuntarResultado(estado: CanchaEstado): Promise<void> {
    await this.adjuntarJson('resultado-observado', {
      titulo: this.info.title,
      entrada: estado.entrada,
      original: estado.original,
      nuevaTarifa: estado.nuevaTarifa,
      observado: estado.observado,
    });
  }
}
