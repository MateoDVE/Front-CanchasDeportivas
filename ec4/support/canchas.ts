import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { readJson } from './http';

export interface Cancha {
  id: number;
  complexId: number;
  name: string;
  courtType: string;
  pricePerHour: number;
  isActive: boolean;
}

export interface RespuestaObservada {
  status: number;
  body: unknown;
}

/** Contexto de un escenario de canchas: altas propias y última respuesta HTTP. */
export interface CanchasScenario {
  complexId: number;
  creadas: number[];
  nombre?: string;
  respuesta?: RespuestaObservada;
}

/** Nombre exclusivo para altas de prueba (máximo 50 caracteres en `name`). */
export function nombreUnico(): string {
  return `EC4-Cancha-${randomUUID().slice(0, 8)}`;
}

export function consultarCancha(api: APIRequestContext, id: number): Promise<Cancha> {
  return readJson<Cancha>(api.get(`courts/${id}`));
}

export function listarCanchasAdmin(api: APIRequestContext): Promise<Cancha[]> {
  return readJson<Cancha[]>(api.get('admin/courts'));
}

export async function buscarPorNombre(
  api: APIRequestContext,
  complexId: number,
  nombre: string,
): Promise<Cancha | undefined> {
  const canchas = await listarCanchasAdmin(api);
  return canchas.find((c) => c.complexId === complexId && c.name === nombre);
}

/** Da de baja la cancha solo si sigue activa, sin tocar otros registros. */
export async function desactivarSiActiva(api: APIRequestContext, id: number): Promise<void> {
  const actual = await consultarCancha(api, id);
  if (!actual.isActive) return;
  const desactivada = await readJson<Cancha>(api.patch(`admin/courts/${id}/toggle`));
  expect(desactivada.isActive, `Dar de baja la cancha ${id}`).toBe(false);
}
