import { expect, type TestInfo } from '@playwright/test';
import { Given, When, Then } from '../fixtures';
import { COMPLEJOS_PRUEBA, decodificarCancha, decodificarResultado } from '../data/canchas';
import { CanchasPage } from '../pages/canchas.page';
import { CanchaSupport, crearEstado, type CanchaEstado } from '../support/canchas';

interface ContextoEscenario {
  canchasPage: CanchasPage;
  canchaSupport: CanchaSupport;
  canchaEstado: CanchaEstado;
}

const contextos = new WeakMap<TestInfo, ContextoEscenario>();

function obtenerContexto(
  adminPage: CanchasPage['page'],
  api: ConstructorParameters<typeof CanchaSupport>[0],
  info: TestInfo,
): ContextoEscenario {
  let ctx = contextos.get(info);
  if (!ctx) {
    const canchasPage = new CanchasPage(adminPage);
    ctx = {
      canchasPage,
      canchaSupport: new CanchaSupport(api, canchasPage, info),
      canchaEstado: crearEstado(),
    };
    contextos.set(info, ctx);
  }
  return ctx;
}

// ======================================================
// INSERT · CA-I-01 a CA-I-17
// ======================================================

Given('un administrador con los complejos de prueba Norte y Sur activos',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchasPage, canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    await canchaSupport.asegurarComplejos(canchaEstado);
    canchaEstado.antes = await canchasPage.abrirListado();
    await canchaSupport.adjuntarJson('estado-anterior', canchaEstado.antes.map((c) => ({ id: c.id, name: c.name })));
  });

When('registra en {string} una cancha {string} de tipo {string} a {int} Bs por hora con portada {string}',
  async ({ adminPage, sesiones, $testInfo },
    complejo: string, nombre: string, deporte: string, tarifa: number, portada: string) => {
    const { canchasPage, canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    const entrada = decodificarCancha(complejo, nombre, deporte, String(tarifa), portada);
    canchaEstado.entrada = entrada;
    await canchaSupport.adjuntarJson('datos-entrada', {
      codigos: { complejo, nombre, deporte, tarifa, portada },
      valores: { ...entrada, complejo: COMPLEJOS_PRUEBA[entrada.complejo].name, longitudNombre: entrada.nombre.length },
    });
    await canchasPage.abrirFormularioAlta();
    await canchasPage.completarAlta(entrada);
    // Evidencia de la selección del complejo: la tabla no tiene columna de complejo.
    await canchasPage.capturarElemento($testInfo, canchasPage.modalAlta, 'formulario-alta');
    await canchasPage.registrarCancha();
  });

Then('el alta de cancha queda {string} y se comprueba en el listado',
  async ({ adminPage, sesiones, $testInfo }, resultado: string) => {
    const { canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    if (decodificarResultado(resultado) === 'guardado') await canchaSupport.verificarAltaGuardada(canchaEstado);
    else await canchaSupport.verificarAltaRechazada(canchaEstado);
    await canchaSupport.adjuntarResultado(canchaEstado);
  });

// ======================================================
// UPDATE · CA-U-01 a CA-U-08
// ======================================================

Given('un administrador y una cancha activa con tarifa de {int} Bs por hora',
  async ({ adminPage, sesiones, $testInfo }, anterior: number) => {
    const { canchasPage, canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    const original = await canchaSupport.prepararCancha(canchaEstado, anterior);
    await canchasPage.abrirListado();
    await canchasPage.verificarFila(original.id, { nombre: original.name, deporte: 'Futsal', tarifa: anterior, activa: true });
    await canchasPage.capturarFila($testInfo, original.id, 'fila-tarifa-anterior');
  });

When('intenta ajustar el precio a {int} Bs por hora',
  async ({ adminPage, sesiones, $testInfo }, nueva: number) => {
    const { canchasPage, canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    const original = canchaEstado.original!;
    canchaEstado.nuevaTarifa = nueva;
    await canchaSupport.adjuntarJson('datos-ajuste', { id: original.id, anterior: original.pricePerHour, nueva });
    await canchasPage.abrirAjustePrecio(original.id, original.name, original.pricePerHour);
    await canchasPage.escribirNuevoPrecio(nueva);
    await canchasPage.capturarElemento($testInfo, canchasPage.modalPrecio, 'dialogo-ajustar-precio');
    await canchasPage.pulsarGuardarPrecio();
    // Un precio válido exige completar la confirmación «Actualizar precio».
    if (nueva > 0) await canchasPage.confirmarActualizarPrecio(original.name, nueva);
  });

Then('el ajuste queda {string} y se comprueba la tarifa de la misma cancha',
  async ({ adminPage, sesiones, $testInfo }, resultado: string) => {
    const { canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    if (decodificarResultado(resultado) === 'guardado') await canchaSupport.verificarAjusteGuardado(canchaEstado);
    else await canchaSupport.verificarAjusteRechazado(canchaEstado);
    await canchaSupport.adjuntarResultado(canchaEstado);
  });

// ======================================================
// SELECT · CA-S-01
// ======================================================

Given('que existe una cancha de prueba con datos conocidos',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    await canchaSupport.prepararCancha(canchaEstado, 100);
  });

When('el administrador abre Complejos & Canchas y localiza la fila de la cancha',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchasPage, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    await canchasPage.abrirListado();
    const fila = canchasPage.fila(canchaEstado.original!.id);
    await expect(fila).toBeVisible();
    await expect(fila.locator('strong').first()).toHaveText(canchaEstado.original!.name);
  });

Then('su fila muestra el nombre, el deporte, la tarifa por hora y el estado ACTIVA preparados',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    await canchaSupport.verificarConsulta(canchaEstado);
    await canchaSupport.adjuntarResultado(canchaEstado);
  });

// ======================================================
// DELETE · CA-D-01
// ======================================================

Given('que existe una cancha de prueba en estado activo',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchasPage, canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    const original = await canchaSupport.prepararCancha(canchaEstado, 100);
    await canchasPage.abrirListado();
    await canchasPage.verificarFila(original.id, { nombre: original.name, deporte: 'Futsal', tarifa: 100, activa: true });
    await canchasPage.capturarFila($testInfo, original.id, 'fila-activa-antes-de-baja');
  });

When('el administrador pulsa Deshabilitar en la fila de la cancha',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchasPage, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    await canchasPage.solicitarBaja(canchaEstado.original!.id);
    await canchasPage.capturarPantalla($testInfo, 'dialogo-confirmacion-baja');
  });

When('confirma Cambiar estado de la cancha una sola vez',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchasPage } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    await canchasPage.confirmarBaja();
  });

Then('la misma fila muestra INACTIVA después de recargar el listado',
  async ({ adminPage, sesiones, $testInfo }) => {
    const { canchaSupport, canchaEstado } = obtenerContexto(adminPage, sesiones.adminApi, $testInfo);
    await canchaSupport.verificarBaja(canchaEstado);
    await canchaSupport.adjuntarResultado(canchaEstado);
  });
