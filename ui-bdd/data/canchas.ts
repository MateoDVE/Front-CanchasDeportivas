import { resolve } from 'node:path';

// ======================================================
// Diccionario de la matriz Pairwise de Canchas
// (docs/primera-instancia/04-matrices-pairwise.md)
// ======================================================

export type ComplejoCodigo = 'Norte' | 'Sur';
export type DeporteCodigo = 'Futsal' | 'Wally' | 'Racket' | 'Padel';
export type Resultado = 'guardado' | 'rechazado';

export const COMPLEJOS_PRUEBA: Record<ComplejoCodigo, { name: string; location: string; contactInfo: string }> = {
  Norte: { name: 'Complejo Norte', location: 'Av. Norte 100', contactInfo: '70000010' },
  Sur: { name: 'Complejo Sur', location: 'Av. del Sur 245', contactInfo: '70000020' },
};

/** Etiqueta visible de cada deporte en el desplegable del formulario de alta. */
export const DEPORTE_VISIBLE: Record<DeporteCodigo, string> = {
  Futsal: 'Futsal',
  Wally: 'Wally',
  Racket: 'Racket',
  Padel: 'Pádel',
};

/** Etiqueta que muestra la tabla administrativa (court.courtType guardado). */
export const DEPORTE_TABLA: Record<DeporteCodigo, string> = {
  Futsal: 'Futsal',
  Wally: 'Wally',
  Racket: 'Racket',
  Padel: 'Padel',
};

export const CANCHA_LIMITES = { nombre: 30, tarifaMinima: 1 } as const;

export const CANCHA_MENSAJES = {
  creada: '✅ Nueva cancha registrada con éxito.',
  nombreRequerido: 'Nombre y complejo son requeridos para la cancha.',
  tarifaInvalidaServidor: /mayor a 0/,
  precioInvalido: 'Ingresa un precio por hora válido.',
  estadoActualizado: 'Estado de la cancha actualizado.',
  confirmarPrecioTitulo: 'Actualizar precio',
  confirmarPrecioBoton: 'Actualizar precio',
  confirmarEstadoTitulo: 'Cambiar estado de la cancha',
  confirmarEstadoBoton: 'Cambiar estado',
} as const;

export const PORTADA_PNG = resolve(__dirname, 'portada-prueba.png');

export interface CanchaEntrada {
  complejo: ComplejoCodigo;
  nombre: string;
  deporte: DeporteCodigo;
  tarifa: number;
  portada: boolean;
}

export interface CanchaFila {
  name: string;
  courtType: string;
  price: string;
  status: 'ACTIVA' | 'INACTIVA';
  hasImage: boolean;
}

export interface CanchaRegistro {
  id: number;
  name: string;
  courtType: string;
  pricePerHour: number;
  isActive: boolean;
  complexId: number;
  images?: string[];
}

/** Traduce el código de nombre de la matriz al texto que se escribe. */
export function decodificarNombre(codigo: string): string {
  switch (codigo) {
    case 'vacío': return '';
    case 'N1': return 'N';
    case 'N30': return 'N'.repeat(CANCHA_LIMITES.nombre);
    case 'CanchaSur': return 'Cancha Sur';
    default: throw new Error(`Código de nombre desconocido: ${codigo}`);
  }
}

export function decodificarComplejo(codigo: string): ComplejoCodigo {
  if (codigo === 'Norte' || codigo === 'Sur') return codigo;
  throw new Error(`Código de complejo desconocido: ${codigo}`);
}

export function decodificarDeporte(codigo: string): DeporteCodigo {
  if (codigo in DEPORTE_VISIBLE) return codigo as DeporteCodigo;
  throw new Error(`Código de deporte desconocido: ${codigo}`);
}

export function decodificarPortada(codigo: string): boolean {
  if (codigo === 'PNG') return true;
  if (codigo === 'ninguna') return false;
  throw new Error(`Código de portada desconocido: ${codigo}`);
}

export function decodificarResultado(codigo: string): Resultado {
  if (codigo === 'guardado' || codigo === 'rechazado') return codigo;
  throw new Error(`Resultado desconocido: ${codigo}`);
}

export function decodificarCancha(
  complejo: string, nombre: string, deporte: string, tarifa: string, portada: string,
): CanchaEntrada {
  return {
    complejo: decodificarComplejo(complejo),
    nombre: decodificarNombre(nombre),
    deporte: decodificarDeporte(deporte),
    tarifa: Number(tarifa),
    portada: decodificarPortada(portada),
  };
}

/** Formato de la columna «Tarifa por Hora» (pipe number:'1.2-2' en es-BO / en-US). */
export function formatoTarifa(valor: number): RegExp {
  const entero = Math.trunc(valor);
  const miles = entero.toLocaleString('en-US').replace(/,/g, '[.,]?');
  return new RegExp(`^\\s*Bs\\s*${miles}[.,]00/hr\\s*$`);
}
