
import assert from 'node:assert/strict';
import { expect, type APIRequestContext } from '@playwright/test';
import { readJson } from './http';

export const COMPLEXES_PATH = 'admin/complexes';

/**
 * Datos utilizados para registrar un complejo deportivo.
 */
export interface ComplexInput {
  name: string;
  location: string;
  contactInfo: string;
}

/**
 * Datos permitidos para actualizar un complejo.
 */
export type ComplexUpdateInput = Partial<ComplexInput>;

/**
 * Representación de un complejo devuelto por la API.
 */
export interface ComplexRecord extends ComplexInput {
  id: number;
  isActive: boolean;
  paymentQrUrl?: string | null;
}

/**
 * Contexto independiente de cada escenario BDD de complejos.
 */
export interface ComplexScenario {
  id?: number;
  input?: ComplexInput;
  updateInput?: ComplexUpdateInput;

  original?: ComplexRecord;
  observed?: ComplexRecord;

  responseStatus?: number;

  exclusiveLocation?: string;
  locationExistsBefore?: boolean;
  locationExistsAfter?: boolean;

  listedComplexes?: ComplexRecord[];

  createdIds: number[];
}

/**
 * Obtiene el listado administrativo de complejos.
 * Incluye complejos activos e inactivos.
 */
export async function listComplexes(
  api: APIRequestContext,
): Promise<ComplexRecord[]> {
  return readJson<ComplexRecord[]>(
    api.get(COMPLEXES_PATH),
    200,
  );
}

/**
 * Busca un complejo por su identificador.
 */
export async function findComplex(
  api: APIRequestContext,
  id: number,
): Promise<ComplexRecord | undefined> {
  const complexes = await listComplexes(api);

  return complexes.find((complex) => complex.id === id);
}

/**
 * Obtiene un complejo y comprueba que realmente existe.
 */
export async function readComplex(
  api: APIRequestContext,
  id: number,
): Promise<ComplexRecord> {
  const complex = await findComplex(api, id);

  assert.ok(
    complex,
    `El complejo con ID ${id} debe existir en administración.`,
  );

  return complex;
}

/**
 * Recupera el identificador almacenado en el escenario.
 */
export function complexScenarioId(
  scenario: ComplexScenario,
): number {
  const id = scenario.id;

  assert.ok(
    typeof id === 'number' &&
      Number.isInteger(id) &&
      id > 0,
    'El escenario debe tener un identificador de complejo válido.',
  );

  return id;
}

/**
 * Comprueba si existe un complejo con una ubicación específica.
 * Se utiliza principalmente en CO-03.
 */
export async function complexExistsAtLocation(
  api: APIRequestContext,
  location: string,
): Promise<boolean> {
  const complexes = await listComplexes(api);

  return complexes.some(
    (complex) => complex.location === location,
  );
}

/**
 * Registra el ID de un complejo creado por el propio escenario.
 * Permite realizar la limpieza incluso si falla una comprobación.
 */
export function rememberCreatedComplex(
  scenario: ComplexScenario,
  id: number,
): void {
  assert.ok(
    Number.isInteger(id) && id > 0,
    'La API debe devolver un identificador de complejo válido.',
  );

  scenario.id = id;

  if (!scenario.createdIds.includes(id)) {
    scenario.createdIds.push(id);
  }
}

/**
 * Da de baja un complejo de prueba únicamente si está activo.
 */
export async function deactivateTestComplex(
  api: APIRequestContext,
  id: number,
): Promise<void> {
  const current = await readComplex(api, id);

  if (!current.isActive) {
    return;
  }

  const response = await api.delete(
    `${COMPLEXES_PATH}/${id}`,
  );

  expect(
    response.status(),
    `Dar de baja el complejo de prueba ${id}`,
  ).toBe(204);

  const after = await readComplex(api, id);

  expect(
    after.isActive,
    `El complejo ${id} debe quedar inactivo`,
  ).toBe(false);
}
