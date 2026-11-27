# Marcelo · CRUD de Complejo y cobertura

Tu entrega tiene dos partes. Primero, ocho casos de integración que demuestren cómo SportReserva guarda, modifica, consulta y desactiva un complejo. Después, la [medición de cobertura](cobertura.md) mientras Mateo ejecuta los tres bloques de la suite.

## Preparar el bloque

1. Sigue la [preparación local de Mateo](../mateo/README.md). Para practicar este bloque necesitas la sesión de administrador. La ejecución conjunta también utiliza las cuentas de cliente y secretaría.
2. Crea `ec4/features/complejos.feature` y `ec4/steps/complejos.steps.ts` en el frontend. Escribe primero el comportamiento esperado en español. El nombre del escenario, o el título de cada ejemplo, debe incluir el ID que Ostin buscará en el reporte.
3. Usa `adminApi` de las [fixtures compartidas](../../../ec4/fixtures.ts). Para editar, consultar o desactivar un complejo existente, pide `complexId` en el paso. Para probar un alta, crea el complejo dentro de `Cuando` y conserva el ID que devuelva esa operación.
4. Las peticiones del bloque utilizan `admin/complexes` como ruta relativa. La configuración ya incorpora `/api/v1/`. El listado administrativo devuelve activos e inactivos. Localiza el registro por ID, incluso si hay otros complejos con el mismo nombre.

## Matriz de los ocho casos

Los valores de la última columna son expectativas de diseño. El resultado observado se obtiene al ejecutar cada escenario.

| ID | Qué preparar y qué enviar | Qué debe comprobar `Entonces` |
| --- | --- | --- |
| CO-01 | Alta de Complejo Norte, ubicación Av. América y contacto `70000001`. Enviar `POST admin/complexes`. | HTTP 201. Usar el ID recibido para encontrar el complejo en un `GET` nuevo. Comparar `name`, `location`, `contactInfo` e `isActive: true`. |
| CO-02 | Repetir el alta con Complejo Sur, Av. Petrolera y contacto `70000002`. | HTTP 201. La fila identificada por su propio ID contiene los datos de Sur. |
| CO-03 | Usar una ubicación exclusiva de esta ejecución. Comprobar que está libre y enviar `name: ''` con ubicación y contacto válidos. | HTTP 400. Consultar otra vez el listado y verificar que sigue sin existir un complejo con esa ubicación. |
| CO-04 | Preparar `complexId`. Enviar `PUT admin/complexes/{id}` con `{ name: 'Complejo Central' }`. | HTTP 200. Consultar el mismo ID y comparar su nuevo nombre. |
| CO-05 | Preparar otro complejo. Actualizar solo `location` a Av. Blanco Galindo. | HTTP 200. Al releer el ID aparece la nueva ubicación y se conserva el nombre inicial. |
| CO-06 | Leer el nombre actual del complejo propio. Enviar `PUT` con `{ name: '' }`. | HTTP 400. En una consulta posterior, el mismo ID conserva el nombre guardado antes del intento. |
| CO-07 | Preparar un complejo con datos conocidos y ejecutar `GET admin/complexes`. | HTTP 200. Encontrar el ID preparado y comparar sus datos con los de la preparación. |
| CO-08 | Verificar que el complejo propio esté activo. Ejecutar `DELETE admin/complexes/{id}` una vez. | HTTP 204. En el listado administrativo se conserva el ID con `isActive: false`. |

Para CO-01 y CO-02 puedes usar un `Esquema del escenario` con el título `<id> Registrar el complejo <nombre>` y una fila por entrada en `Ejemplos`. Así cada fila aparece como una ejecución independiente. En CO-03, una ubicación como `EC4-` seguida de un UUID permite reconocer un alta inesperada aunque el nombre esté vacío.

## Ejemplo completo de baja lógica

Este ejemplo sirve como primer caso para conectar el Gherkin con la API. Completa los otros siete siguiendo la matriz.

```gherkin
# language: es
@ec4 @complejos
Característica: Administración de complejos deportivos

  Escenario: CO-08 Dar de baja un complejo activo
    Dado que el administrador tiene un complejo activo
    Cuando da de baja ese complejo
    Entonces el complejo figura como inactivo en administración
```

En `complejos.steps.ts`, una función se ocupa de consultar el registro. Cada definición de paso tiene una sola responsabilidad. En la baja se comprueba el estado HTTP directamente porque la respuesta 204 tiene el cuerpo vacío.

```typescript
import { expect, type APIRequestContext } from '@playwright/test';
import { Given, When, Then, test } from '../fixtures';
import { readJson } from '../support/http';

type Complejo = { id: number; isActive: boolean };

async function consultarComplejo(api: APIRequestContext, id: number) {
  const registros = await readJson<Complejo[]>(api.get('admin/complexes'));
  return registros.find((registro) => registro.id === id);
}

Given('que el administrador tiene un complejo activo', async ({ adminApi, complexId }) => {
  const antes = await consultarComplejo(adminApi, complexId);
  expect(antes).toMatchObject({ id: complexId, isActive: true });
});

When('da de baja ese complejo', async ({ adminApi, complexId }) => {
  const respuesta = await adminApi.delete(`admin/complexes/${complexId}`);
  expect(respuesta.status()).toBe(204);
});

Then('el complejo figura como inactivo en administración', async ({ adminApi, complexId }) => {
  const despues = await consultarComplejo(adminApi, complexId);
  await test.info().attach('CO-08-consulta-posterior', {
    body: JSON.stringify({ id: complexId, activoObservado: despues?.isActive ?? null }),
    contentType: 'application/json',
  });
  expect(despues).toMatchObject({ id: complexId, isActive: false });
});
```

Para las altas, usa una fixture de alcance de escenario que recuerde el ID creado en `Cuando` y dé de baja ese ID al finalizar, también si falla una aserción. La fixture `complexId` administra únicamente el registro que ella misma prepara. Guarda también en el contexto del caso los valores anteriores que necesites comparar. El patrón de [preparación y limpieza de Mateo](../../../ec4/fixtures.ts) muestra cómo usar `use` y `finally`.

## Ejecutar y entregar

Una vez incorporados los archivos, ejecuta estos comandos desde el frontend. El último abre el reporte HTML con los pasos y adjuntos del bloque.

```powershell
npm run test:ec4:typecheck
npm run test:ec4 -- --list --grep "CO-" --reporter=list
npm run test:ec4:local -- --grep CO-08
npm run test:ec4:local -- --grep "CO-"
npm run test:ec4:report
```

Al completar el bloque, el listado debe mostrar **ocho ID distintos**. Entrega a Ostin las rutas del Gherkin y los pasos, el reporte con el estado real de cada ID y, al menos, el detalle de una modificación rechazada y la consulta posterior de una baja. Explica una dificultad real del bloque. Para el informe final, coordina la corrida conjunta con Mateo y adjunta las capturas y el resumen de cobertura de esa misma ejecución.
