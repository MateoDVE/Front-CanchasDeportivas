# Robert · CRUD de Cancha

Tu bloque tiene ocho casos de integración. Cada uno opera sobre una cancha de prueba asociada a un complejo conocido. La comprobación más importante es volver a consultar la cancha por su ID después de escribir o de recibir un rechazo.

## Preparar el bloque

1. Completa la [preparación local de Mateo](../mateo/README.md). Crea `ec4/features/canchas.feature` y `ec4/steps/canchas.steps.ts` en el frontend. Usa Gherkin en español y las definiciones de pasos compartidas.
2. Para una **inserción**, solicita `adminApi` y `complexId`. El complejo es la precondición y el alta de la cancha es la acción que se evalúa. Guarda el ID devuelto por el `POST` de ese caso.
3. Para una **edición, consulta o baja**, solicita `courtId`. La [fixture](../../../ec4/fixtures.ts) ya prepara una cancha Futsal activa de Bs 100/h en su propio complejo. Si también pides `complexId` en ese escenario, recibes el ID del mismo complejo.
4. Los campos del alta son `complexId`, `name`, `courtType` y `pricePerHour`. Envía el precio como número. Usa `admin/courts` como ruta relativa y `GET courts/{id}` para releer una cancha por ID. El caso de consulta CA-07 ejercita específicamente el listado administrativo.

## Matriz de los ocho casos

| ID | Qué preparar y qué enviar | Qué debe comprobar `Entonces` |
| --- | --- | --- |
| CA-01 | `POST admin/courts` con el complejo propio, Cancha Norte, `Futsal` y `pricePerHour: 100`. | HTTP 201. Releer el ID recibido. Verificar nombre, complejo, deporte, tarifa y estado activo. |
| CA-02 | Alta de Cancha Sur en su complejo de prueba, `Padel` y Bs 150/h. | HTTP 201. Releer el nuevo ID y comprobar los datos de esta segunda entrada. |
| CA-03 | Elegir un nombre exclusivo y comprobar su ausencia en el complejo. Enviar el alta con `pricePerHour: 0` y los demás campos válidos. | HTTP 400. En el listado posterior, el par complejo y nombre sigue ausente. |
| CA-04 | Preparar `courtId`. Enviar `PUT admin/courts/{id}` con `{ name: 'Cancha Principal' }`. | HTTP 200. La consulta del mismo ID devuelve el nuevo nombre y el complejo original. |
| CA-05 | Con una cancha a Bs 100/h, enviar `PUT` con `{ pricePerHour: 120 }`. | HTTP 200. La nueva lectura muestra Bs 120/h para la misma cancha. |
| CA-06 | Verificar una tarifa inicial de Bs 100/h. Intentar actualizarla a cero. | HTTP 400. Una consulta independiente sigue mostrando Bs 100/h. |
| CA-07 | Con `courtId` y `complexId` conocidos, ejecutar `GET admin/courts`. | HTTP 200. Localizar la fila por ID y comprobar el complejo asociado, el deporte y la tarifa. |
| CA-08 | Partir de una cancha activa. Ejecutar una sola vez `PATCH admin/courts/{id}/toggle`. | HTTP 200. Releer la cancha por ID y comprobar `isActive: false`. Una segunda llamada volvería a activarla. |

Para nombrar altas usa, por ejemplo, `EC4-Cancha-` más los ocho primeros caracteres de un UUID. Esto identifica el intento sin exceder el máximo de 50 caracteres de `name`. Las dos entradas válidas se pueden expresar en un `Esquema del escenario` con `<id>` en el título y dos filas en `Ejemplos`.

## Ejemplo completo de una modificación rechazada

El escenario expresa lo que debe ocurrir con la tarifa. Los pasos TypeScript comprueban el rechazo y el valor guardado mediante peticiones diferentes.

```gherkin
# language: es
@ec4 @canchas
Característica: Administración de canchas

  Escenario: CA-06 Conservar la tarifa cuando se rechaza un precio cero
    Dado que el administrador tiene una cancha con una tarifa de 100 Bs por hora
    Cuando intenta cambiar la tarifa de esa cancha a 0 Bs por hora
    Entonces la cancha conserva su tarifa de 100 Bs por hora
```

```typescript
import { expect, type APIRequestContext } from '@playwright/test';
import { Given, When, Then, test } from '../fixtures';
import { readJson } from '../support/http';

type Cancha = { id: number; pricePerHour: number };

function consultarCancha(api: APIRequestContext, id: number) {
  return readJson<Cancha>(api.get(`courts/${id}`));
}

Given('que el administrador tiene una cancha con una tarifa de {int} Bs por hora',
  async ({ adminApi, courtId }, tarifa: number) => {
    const antes = await consultarCancha(adminApi, courtId);
    expect(antes).toMatchObject({ id: courtId, pricePerHour: tarifa });
  });

When('intenta cambiar la tarifa de esa cancha a {int} Bs por hora',
  async ({ adminApi, courtId }, precio: number) => {
    const respuesta = await adminApi.put(`admin/courts/${courtId}`, {
      data: { pricePerHour: precio },
    });
    await test.info().attach('CA-06-intento', {
      body: JSON.stringify({ id: courtId, precioEnviado: precio, http: respuesta.status() }),
      contentType: 'application/json',
    });
    expect(respuesta.status()).toBe(400);
  });

Then('la cancha conserva su tarifa de {int} Bs por hora',
  async ({ adminApi, courtId }, tarifa: number) => {
    const despues = await consultarCancha(adminApi, courtId);
    await test.info().attach('CA-06-tarifa-posterior', {
      body: JSON.stringify({ id: despues.id, tarifaObservada: despues.pricePerHour }),
      contentType: 'application/json',
    });
    expect(despues).toMatchObject({ id: courtId, pricePerHour: tarifa });
  });
```

Al implementar CA-05 y CA-06, puedes compartir el paso que envía el cambio si guardas la respuesta en una fixture de escenario y compruebas el HTTP en el `Entonces` de cada caso. En el ejemplo anterior, el `Cuando` comprueba el 400 porque está dedicado al rechazo. Si agregas un paso para el cambio válido, evita registrar otra definición con el mismo texto.

Para las altas creadas dentro de `Cuando`, registra sus IDs en el contexto del caso. En la limpieza, consulta primero el estado de cada cancha propia y ejecuta `toggle` solo si está activa. La fixture `courtId` ya sigue ese procedimiento para la cancha que ella crea. Las peticiones de baja y de limpieza deben conservar los demás registros del entorno.

## Ejecutar y entregar

Una vez incorporados los archivos, ejecuta estos comandos desde el frontend. El último abre el reporte HTML con los pasos y adjuntos del bloque.

```powershell
npm run test:ec4:typecheck
npm run test:ec4 -- --list --grep "CA-" --reporter=list
npm run test:ec4:local -- --grep CA-06
npm run test:ec4:local -- --grep "CA-"
npm run test:ec4:report
```

Comprueba que aparecen **ocho ID distintos**. Entrega a Ostin los archivos de escenarios y pasos, los resultados por ID, el intento y la lectura posterior de CA-06 y el estado antes y después de CA-08. Conserva los adjuntos con el reporte de la ejecución correspondiente. A Mateo le corresponde integrar este bloque en la corrida de 17 casos.

## Resultados del bloque

Los ocho casos pasaron en la API local con repositorios en memoria (`npm run test:ec4:local -- --grep "CA-"`, 8 passed en 3,4 s). La suite completa con PR-01 también pasó (9 passed). El [registro de ejecución](evidencia-ca.json) conserva el resultado por ID y los adjuntos JSON de cada caso.

| ID | Resultado | Evidencia adjunta |
| --- | --- | --- |
| CA-01 | Pasó | `alta-Cancha Norte`: respuesta 201 y lectura por ID (Futsal, Bs 100/h, activa). |
| CA-02 | Pasó | `alta-Cancha Sur`: respuesta 201 y lectura por ID (Padel, Bs 150/h, activa). |
| CA-03 | Pasó | `CA-03-intento` (HTTP 400, "El precio por hora debe ser mayor a 0") y `CA-03-listado-posterior` sin el nombre exclusivo. |
| CA-04 | Pasó | `CA-04-lectura-posterior`: nombre Cancha Principal y mismo complejo. |
| CA-05 | Pasó | `CA-05-lectura-posterior`: tarifa Bs 120/h. |
| CA-06 | Pasó | `CA-06-intento` (precio 0, HTTP 400) y `CA-06-tarifa-posterior` con Bs 100/h. |
| CA-07 | Pasó | `CA-07-fila`: fila localizada por ID en `GET admin/courts` con complejo, Futsal y Bs 100/h. |
| CA-08 | Pasó | `CA-08-estado-antes` (`isActive: true`) y `CA-08-estado-despues` (`isActive: false`) tras un solo `toggle`. |

Archivos del bloque: [canchas.feature](../../../ec4/features/canchas.feature), [canchas.steps.ts](../../../ec4/steps/canchas.steps.ts) y [support/canchas.ts](../../../ec4/support/canchas.ts). La fixture `canchas` de [fixtures.ts](../../../ec4/fixtures.ts) registra las altas creadas en cada caso y las desactiva al terminar, antes de dar de baja el complejo de prueba.

En Linux, la configuración local espera el backend en `../back-canchas-deportivas` (con minúsculas) y un `dist` recompilado con `npm run build`.
