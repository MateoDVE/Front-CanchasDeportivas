import { expect } from '@playwright/test';

import {
  Given,
  When,
  Then,
} from '../marcelo.fixtures';

import {
  decodeComplexData,
  decodeOutcome,
  emptyComplexFields,
} from '../data/complejos';

// ======================================================
// INSERT - PRECONDICIÓN
// ======================================================


Given(
  'un administrador en el listado de complejos de prueba',
  async ({
    complejosPage,
    complexSupport,
    complexState,
  }) => {
    await expect(
      complejosPage.listado,
    ).toBeAttached();

    await expect(
      complejosPage.nuevoComplejo,
    ).toBeVisible();

    await complexSupport.guardarEstadoAnterior(
      complexState,
    );
  },
);

// ======================================================
// INSERT - ACCIÓN
// ======================================================

When(
  'registra un complejo con nombre {string}, ubicación {string} y contacto {string}',
  async (
    {
      complejosPage,
      complexSupport,
      complexState,
      $testInfo,
    },
    nombre: string,
    ubicacion: string,
    contacto: string,
  ) => {
    const data = decodeComplexData(
      nombre,
      ubicacion,
      contacto,
    );

    complexState.input = data;

    await complexSupport.adjuntarJson(
      'datos-entrada',
      {
        codes: {
          nombre,
          ubicacion,
          contacto,
        },
        values: data,
        emptyFields: emptyComplexFields(data),
      },
    );

    await complejosPage.abrirFormularioNuevo();

    await complejosPage.completarFormulario(
      data,
    );

    await complejosPage.capturarEvidencia(
      $testInfo,
      'formulario-alta',
    );

    await complejosPage.guardarFormulario();
  },
);

// ======================================================
// INSERT - RESULTADO
// ======================================================

Then(
  'el alta de complejo queda {string} y se comprueba en el listado',
  async (
    {
      complexSupport,
      complexState,
    },
    resultado: string,
  ) => {
    const outcome = decodeOutcome(resultado);

    if (outcome === 'guardado') {
      await complexSupport.verificarAltaGuardada(
        complexState,
      );
    } else {
      await complexSupport.verificarAltaRechazada(
        complexState,
      );
    }

    await complexSupport.adjuntarResultado(
      complexState,
    );
  },
);

// ======================================================
// UPDATE - PRECONDICIÓN
// ======================================================

Given(
  'un administrador y un complejo activo con datos originales conocidos',
  async ({
    complejosPage,
    complexSupport,
    complexState,
    $testInfo,
  }) => {
    const original =
      await complexSupport.prepararComplejo();

    complexState.original = original;

    await complejosPage.verificarTarjeta(
      original,
      true,
    );

    await complexSupport.guardarEstadoAnterior(
      complexState,
    );

    await complejosPage.capturarTarjeta(
      $testInfo,
      original,
      'complejo-antes-de-editar',
    );
  },
);

// ======================================================
// UPDATE - ACCIÓN
// ======================================================

When(
  'edita ese complejo con nombre {string}, ubicación {string} y contacto {string}',
  async (
    {
      complejosPage,
      complexSupport,
      complexState,
      $testInfo,
    },
    nombre: string,
    ubicacion: string,
    contacto: string,
  ) => {
    const original =
      complexSupport.requerirOriginal(
        complexState,
      );

    const data = decodeComplexData(
      nombre,
      ubicacion,
      contacto,
    );

    complexState.input = data;

    await complexSupport.adjuntarJson(
      'datos-edicion',
      {
        original,
        input: data,
        codes: {
          nombre,
          ubicacion,
          contacto,
        },
        emptyFields: emptyComplexFields(data),
      },
    );

    await complejosPage.abrirFormularioEdicion(
      original,
    );

    await complejosPage.completarFormulario(
      data,
    );

    await complejosPage.capturarEvidencia(
      $testInfo,
      'formulario-edicion',
    );

    await complejosPage.guardarFormulario();
  },
);

// ======================================================
// UPDATE - RESULTADO
// ======================================================

Then(
  'la edición del complejo queda {string} y se comprueba en el mismo registro',
  async (
    {
      complexSupport,
      complexState,
    },
    resultado: string,
  ) => {
    const outcome = decodeOutcome(resultado);

    if (outcome === 'guardado') {
      await complexSupport.verificarEdicionGuardada(
        complexState,
      );
    } else {
      await complexSupport.verificarEdicionRechazada(
        complexState,
      );
    }

    await complexSupport.adjuntarResultado(
      complexState,
    );
  },
);

// ======================================================
// SELECT - PRECONDICIÓN
// ======================================================

Given(
  'que existe un complejo de prueba con datos conocidos',
  async ({
    complexSupport,
    complexState,
  }) => {
    complexState.original =
      await complexSupport.prepararComplejo();

    await complexSupport.guardarEstadoAnterior(
      complexState,
    );
  },
);

// ======================================================
// SELECT - ACCIÓN
// ======================================================

When(
  'el administrador abre Complejos & Canchas y localiza la tarjeta del complejo',
  async ({
    complejosPage,
    complexSupport,
    complexState,
  }) => {
    const original =
      complexSupport.requerirOriginal(
        complexState,
      );

    await complejosPage.recargarListado();

    const tarjeta =
      complejosPage.localizarTarjeta(original);

    await expect(tarjeta).toHaveCount(1);

    await expect(tarjeta).toBeVisible();
  },
);

// ======================================================
// SELECT - RESULTADO
// ======================================================

Then(
  'su tarjeta muestra el nombre, la ubicación, el contacto y el estado ACTIVO preparados',
  async ({
    complexSupport,
    complexState,
  }) => {
    await complexSupport.verificarConsulta(
      complexState,
    );

    await complexSupport.adjuntarResultado(
      complexState,
    );
  },
);

// ======================================================
// DELETE - PRECONDICIÓN
// ======================================================

Given(
  'que existe un complejo de prueba en estado activo',
  async ({
    complejosPage,
    complexSupport,
    complexState,
    $testInfo,
  }) => {
    const original =
      await complexSupport.prepararComplejo();

    complexState.original = original;

    await complejosPage.verificarTarjeta(
      original,
      true,
    );

    await complexSupport.guardarEstadoAnterior(
      complexState,
    );

    await complejosPage.capturarTarjeta(
      $testInfo,
      original,
      'complejo-activo-antes-de-baja',
    );
  },
);

// ======================================================
// DELETE - ACCIÓN
// ======================================================

When(
  'el administrador pulsa Deshabilitar en la tarjeta del complejo',
  async ({
    complejosPage,
    complexSupport,
    complexState,
    $testInfo,
  }) => {
    const original =
      complexSupport.requerirOriginal(
        complexState,
      );

    await complejosPage.solicitarBaja(
      original,
    );

    await complejosPage.capturarEvidencia(
      $testInfo,
      'dialogo-confirmacion-baja',
    );
  },
);

// ======================================================
// DELETE - CONFIRMACIÓN
// ======================================================

When(
  'confirma Cambiar estado del complejo una sola vez',
  async ({
    complejosPage,
  }) => {
    await complejosPage.confirmarBaja();
  },
);

// ======================================================
// DELETE - RESULTADO
// ======================================================

Then(
  'la misma tarjeta muestra INACTIVO después de recargar el listado',
  async ({
    complexSupport,
    complexState,
  }) => {
    await complexSupport.verificarBaja(
      complexState,
    );

    await complexSupport.adjuntarResultado(
      complexState,
    );
  },
);
