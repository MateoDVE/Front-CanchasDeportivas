# Robert · CRUD de Cancha

Tu bloque tiene ocho casos de integración. Cada uno opera sobre una cancha de prueba asociada a un complejo conocido. La comprobación más importante es volver a consultar la cancha por su ID después de escribir o de recibir un rechazo.

## Preparar el bloque

1. Completa la [preparación local de Mateo](../mateo/README.md). Los ocho casos se encuentran en el [Gherkin en español](../../../ec4/features/canchas.feature) y sus pasos se implementan en [TypeScript](../../../ec4/steps/canchas.steps.ts).
2. Para una **inserción**, usa `adminApi` y el `complexId` que prepara la fixture `canchas`. El complejo es la precondición y el alta de la cancha es la acción que se evalúa. Guarda el ID devuelto por el `POST` de ese caso.
3. Para una **edición, consulta o baja**, solicita `courtId`. La [fixture](../../../ec4/fixtures.ts) ya prepara una cancha Futsal activa de Bs 100/h en su propio complejo. Si también pides `complexId` en ese escenario, recibes el ID del mismo complejo.
4. Los campos del alta son `complexId`, `name`, `courtType` y `pricePerHour`. Envía el precio como número. Usa `admin/courts` como ruta relativa y `GET courts/{id}` para releer una cancha por ID. El caso de consulta CA-07 ejercita específicamente el listado administrativo.

## Matriz de los ocho casos

| ID | Qué preparar y qué enviar | Qué debe comprobar `Entonces` |
| --- | --- | --- |
| CA-01 | `POST admin/courts` con el complejo propio, Cancha Norte, `Futsal` y `pricePerHour: 100`. | HTTP 201. Releer el ID recibido. Verificar nombre, complejo, deporte, tarifa y estado activo. |
| CA-02 | Alta de Cancha Sur en su complejo de prueba, `Padel` y Bs 150/h. | HTTP 201. Releer el nuevo ID y comprobar los datos de esta segunda entrada. |
| CA-03 | Elegir un nombre exclusivo y comprobar su ausencia en el complejo. Enviar el alta con `pricePerHour: 0` y los demás campos válidos. | HTTP 400 y un mensaje que identifica la regla de tarifa positiva. En el listado posterior, el par complejo y nombre sigue ausente. |
| CA-04 | Preparar `courtId`. Enviar `PUT admin/courts/{id}` con `{ name: 'Cancha Principal' }`. | HTTP 200. La consulta del mismo ID devuelve el nuevo nombre y el complejo original. |
| CA-05 | Con una cancha a Bs 100/h, enviar `PUT` con `{ pricePerHour: 120 }`. | HTTP 200. La nueva lectura muestra Bs 120/h para la misma cancha. |
| CA-06 | Verificar una tarifa inicial de Bs 100/h. Intentar actualizarla a cero. | HTTP 400 y un mensaje que identifica la regla de tarifa positiva. Una consulta independiente sigue mostrando Bs 100/h. |
| CA-07 | Con `courtId` y `complexId` conocidos, ejecutar `GET admin/courts`. | HTTP 200. Localizar la fila por ID y comprobar el complejo asociado, el deporte y la tarifa. |
| CA-08 | Partir de una cancha activa. Ejecutar una sola vez `PATCH admin/courts/{id}/toggle`. | HTTP 200. Releer la cancha por ID y comprobar `isActive: false`. Una segunda llamada volvería a activarla. |

CA-03 utiliza el prefijo `EC4-Cancha-` seguido de los ocho primeros caracteres de un UUID para distinguir el intento rechazado. Las dos altas válidas comparten un `Esquema del escenario` con `<id>` en el título y dos filas en `Ejemplos`.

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

En la implementación, `Dado` lee la tarifa inicial. `Cuando` envía el precio cero y guarda la respuesta en la fixture del escenario. `Entonces` exige HTTP 400, comprueba que el mensaje identifica la regla de tarifa positiva y vuelve a consultar el mismo ID para verificar Bs 100/h. Estos son los pasos de CA-06. [Implementación y funciones compartidas](../../../ec4/steps/canchas.steps.ts)

```typescript
Given(
  'que el administrador tiene una cancha con una tarifa de {int} Bs por hora',
  async ({ adminApi, courtId }, tarifa: number) => {
    const antes = await consultarCancha(adminApi, courtId);
    expect(antes).toMatchObject({ id: courtId, pricePerHour: tarifa });
  },
);

When(
  'intenta cambiar la tarifa de esa cancha a {int} Bs por hora',
  async ({ adminApi, courtId, canchas }, precio: number) => {
    const respuesta = await observar(
      await adminApi.put(`admin/courts/${courtId}`, { data: { pricePerHour: precio } }),
    );
    canchas.respuesta = respuesta;
    await adjuntar('CA-06-intento', {
      id: courtId,
      precioEnviado: precio,
      http: respuesta.status,
      respuesta: respuesta.body,
    });
  },
);

Then(
  'la cancha conserva su tarifa de {int} Bs por hora',
  async ({ adminApi, courtId, canchas }, tarifa: number) => {
    comprobarRechazoPorTarifaCero(canchas);
    const despues = await consultarCancha(adminApi, courtId);
    await adjuntar('CA-06-tarifa-posterior', {
      id: despues.id,
      tarifaObservada: despues.pricePerHour,
    });
    expect(despues).toMatchObject({ id: courtId, pricePerHour: tarifa });
  },
);
```

CA-03 usa la misma comprobación de la respuesta. En el alta, el validador identifica el campo como «precio por hora» y exige que sea mayor a cero. En la edición identifica `pricePerHour` y exige un número positivo. La prueba fallará si el servidor rechaza únicamente otro campo, aunque devuelva HTTP 400.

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

El registro de Cancha reúne los ocho resultados y sus adjuntos de la corrida conjunta de 17 casos, ejecutada sobre la API local con repositorios en memoria. Para el informe, Ostin puede seguir cada ID desde el Gherkin hasta sus observaciones en esa misma ejecución. [Evidencia de CA-01 a CA-08](evidencia-ca.json) · [Resultados conjuntos](../evidencias/resultados.json)

| ID | Resultado | Evidencia adjunta |
| --- | --- | --- |
| CA-01 | Pasó | `alta-Cancha Norte`: respuesta 201 y lectura por ID (Futsal, Bs 100/h, activa). |
| CA-02 | Pasó | `alta-Cancha Sur`: respuesta 201 y lectura por ID (Padel, Bs 150/h, activa). |
| CA-03 | Pasó | `CA-03-intento` (HTTP 400, "El precio por hora debe ser mayor a 0") y `CA-03-listado-posterior` sin el nombre exclusivo. |
| CA-04 | Pasó | `CA-04-lectura-posterior`: nombre Cancha Principal y mismo complejo. |
| CA-05 | Pasó | `CA-05-lectura-posterior`: tarifa Bs 120/h. |
| CA-06 | Pasó | `CA-06-intento` (precio cero, HTTP 400 y mensaje sobre la regla positiva de `pricePerHour`) y `CA-06-tarifa-posterior` con Bs 100/h. |
| CA-07 | Pasó | `CA-07-fila`: fila localizada por ID en `GET admin/courts` con complejo, Futsal y Bs 100/h. |
| CA-08 | Pasó | `CA-08-estado-antes` (`isActive: true`) y `CA-08-estado-despues` (`isActive: false`) tras un solo `toggle`. |

Archivos del bloque: [canchas.feature](../../../ec4/features/canchas.feature), [canchas.steps.ts](../../../ec4/steps/canchas.steps.ts) y [support/canchas.ts](../../../ec4/support/canchas.ts). La fixture `canchas` de [fixtures.ts](../../../ec4/fixtures.ts) registra las altas creadas en cada caso y las desactiva al terminar, antes de dar de baja el complejo de prueba.

En Linux, la configuración local espera el backend en `../back-canchas-deportivas` (con minúsculas) y un `dist` recompilado con `npm run build`.
