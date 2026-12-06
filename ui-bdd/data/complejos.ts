export interface ComplexData {
  name: string;
  location: string;
  contactInfo: string;
}

export interface ComplexRecord extends ComplexData {
  id: number;
  isActive: boolean;
}

export interface ComplexCardData extends ComplexData {
  isActive: boolean;
}

export type ComplexOutcome = 'guardado' | 'rechazado';

export const COMPLEX_LIMITS = {
  name: 100,
  location: 255,
  contactInfo: 255,
} as const;

export const COMPLEX_MESSAGES = {
  required: 'Nombre, ubicación y contacto son requeridos.',
  saved: 'Complejo guardado correctamente.',
  statusUpdated: 'Estado del complejo actualizado.',
  confirmationTitle: 'Cambiar estado del complejo',
  confirmationButton: 'Cambiar estado',
} as const;

const NAME_VALUES: Record<string, string> = {
  vacío: '',
  N1: 'N',
  Central: 'Complejo Central',
  N100: 'N'.repeat(100),
};

const LOCATION_VALUES: Record<string, string> = {
  vacío: '',
  U1: 'U',
  AvSur: 'Av. del Sur 245',
  U255: 'U'.repeat(255),
};

const CONTACT_VALUES: Record<string, string> = {
  vacío: '',
  C1: 'C',
  Tel: '70000001',
  C255: 'C'.repeat(255),
};

function decodeValue(
  dictionary: Record<string, string>,
  code: string,
  field: string,
): string {
  if (!Object.prototype.hasOwnProperty.call(dictionary, code)) {
    throw new Error(
      `Código Pairwise desconocido: ${code}, campo: ${field}`,
    );
  }

  return dictionary[code];
}

export function decodeComplexData(
  name: string,
  location: string,
  contact: string,
): ComplexData {
  return {
    name: decodeValue(NAME_VALUES, name, 'name'),

    location: decodeValue(
      LOCATION_VALUES,
      location,
      'location',
    ),

    contactInfo: decodeValue(
      CONTACT_VALUES,
      contact,
      'contactInfo',
    ),
  };
}

export function decodeOutcome(
  value: string,
): ComplexOutcome {
  if (value !== 'guardado' && value !== 'rechazado') {
    throw new Error(`Resultado desconocido: ${value}`);
  }

  return value;
}

export function createBaseComplex(
  marker: string,
): ComplexData {
  return {
    name: `UI-BDD-MARCELO-${marker}`.slice(0, 100),
    location: `Calle Norte 10 - ${marker}`.slice(0, 255),
    contactInfo: '70000009',
  };
}

export function emptyComplexFields(
  data: ComplexData,
): string[] {
  return Object.entries(data)
    .filter(([, value]) => value.trim().length === 0)
    .map(([field]) => field);
}

export function complexCardKey(
  data: ComplexCardData,
): string {
  return JSON.stringify([
    data.name,
    data.location,
    data.contactInfo,
    data.isActive,
  ]);
}

export function sortedComplexCards(
  cards: ComplexCardData[],
): string[] {
  return cards.map(complexCardKey).sort();
}
