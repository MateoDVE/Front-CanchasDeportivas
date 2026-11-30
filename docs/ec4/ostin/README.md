# Ostin · Preparar el informe del EC4

Tu responsabilidad es redactar el informe según la guía UCB, comprobar que las evidencias se puedan rastrear hasta el código y distribuir el PDF para la entrega individual. Mateo, Marcelo y Robert ejecutan las pruebas y te entregan sus resultados.

## Fuentes para las secciones 4 y 5

| Responsable y bloque | Archivos que debes abrir | Qué relacionar en el informe |
| --- | --- | --- |
| Mateo · Proceso principal | [Escenario PR-01](../../../ec4/features/reserva.feature) · [Pasos TypeScript](../../../ec4/steps/reserva.steps.ts) | Relaciona las acciones del cliente y de secretaría con las cinco lecturas de saldo del mismo ID de reserva. |
| Marcelo · CRUD de Complejo | [Escenarios CO-01 a CO-08](../../../ec4/features/complejos.feature) · [Pasos TypeScript](../../../ec4/steps/complejos.steps.ts) | En CO-03 se busca la ubicación exclusiva antes y después del rechazo. En CO-08 se localiza el mismo ID en el listado administrativo después de su baja. |
| Robert · CRUD de Cancha | [Escenarios CA-01 a CA-08](../../../ec4/features/canchas.feature) · [Pasos TypeScript](../../../ec4/steps/canchas.steps.ts) | En CA-06 se comprueba por qué falló la edición y cuánto quedó guardado. En CA-08 se compara el estado de la misma cancha antes y después de ejecutar una vez la baja lógica. |

Pide a cada responsable una dificultad que haya encontrado y cómo la resolvió. Conserva una copia identificable del reporte y de los adjuntos que uses. Playwright reemplaza sus archivos de salida en las ejecuciones posteriores.

## Redactar las nueve secciones

| Sección | Qué escribir o insertar |
| --- | --- |
| 1. Portada | Usa el formato UCB y completa nombre del proyecto, integrantes, docente, asignatura y fecha de presentación. |
| 2. Introducción | Explica el propósito de SportReserva y por qué se comprueban el recorrido de reserva, pago y anulación y la gestión de complejos y canchas. |
| 3. Desarrollo del sistema | Presenta a cliente, secretaría y administración. Describe cómo una cancha pertenece a un complejo y cómo cambia el saldo de una reserva. Indica el ambiente utilizado para la ejecución documentada. |
| 4. Formulación de escenarios | Dedica una tabla al **código Gherkin real** de la reserva, otra a Complejo y otra a Cancha. Incluye el ID, las entradas y los bloques `Ejemplos` cuando correspondan. |
| 5. Definiciones de pasos | Muestra el **código TypeScript implementado** y explica qué prepara `Dado`, qué acción ejecuta `Cuando` y qué comprueba `Entonces`. Si se reutiliza un paso, muéstralo una vez y relaciona explícitamente los ID que lo utilizan. |
| 6. Ejecución de pruebas | Presenta una fila por ID con resultado esperado, observado, estado y referencia a la evidencia. Incluye los totales y explica cualquier fallo u omisión. |
| 7. Cobertura de pruebas | Describe la herramienta de Marcelo, cómo se midió el backend durante esa corrida y qué archivos se incluyeron. Inserta la captura del resumen y la de un archivo. Interpreta qué se cubrió y qué quedó pendiente. |
| 8. Conclusiones y lecciones | Apoya cada conclusión en un resultado o dificultad del equipo. Por ejemplo, explica qué defecto permitiría detectar una lectura de la tarifa después de rechazar el precio cero. |
| 9. Anexos | Incluye los enlaces de los dos repositorios y los enlaces permanentes al commit, los `.feature`, los pasos y las evidencias de la entrega. |

## Sección 6 · Resultados de la corrida conjunta

Los 17 escenarios aprobaron en 2,45 segundos, con cero fallos y cero omisiones. Playwright envió peticiones HTTP a la API Nest local con repositorios en memoria. En PR-01 el almacenamiento del comprobante fue simulado. El backend ejecutado fue `c3d9131`. El frontend partió de `b108c3e` e incluyó las correcciones locales de ruta y de validación de tarifa. El JSON conserva los resultados, los adjuntos y las versiones de esta corrida. [Resultados por ID](../evidencias/resultados.json) · [Reporte interactivo de Playwright](../evidencias/reporte-playwright.html)

La columna «Evidencia» indica qué buscar en los adjuntos del ID correspondiente. En los casos de entrada inválida, el rechazo y la lectura posterior forman parte del resultado esperado.

| ID | Comportamiento esperado | Observado | Estado | Evidencia |
| --- | --- | --- | --- | --- |
| PR-01 | Reservar, pagar y anular la misma reserva | Las cinco lecturas del ID `0e859dd9-89aa-4189-b7f5-62f082bfd4b3` dieron saldos de Bs 100, 100, 75, 0 y 0. Terminó en `CANCELLED`. | Pasó | `Recorrido de PR-01`, campo `balances` |
| CO-01 | Registrar el primer complejo y recuperarlo activo | HTTP 201. ID 9, Complejo Norte, Av. América, contacto 70000001, activo. | Pasó | `input` y `observed` |
| CO-02 | Registrar el segundo complejo y recuperarlo activo | HTTP 201. ID 10, Complejo Sur, Av. Petrolera, contacto 70000002, activo. | Pasó | `input` y `observed` |
| CO-03 | Rechazar el alta con nombre vacío | HTTP 400. La ubicación exclusiva estaba ausente antes y después del intento. | Pasó | `locationExistsBefore` y `locationExistsAfter` |
| CO-04 | Actualizar el nombre | HTTP 200. La nueva consulta del ID 11 devolvió Complejo Central. | Pasó | `updateInput` y `observed` |
| CO-05 | Actualizar la ubicación y conservar el nombre | HTTP 200. El ID 12 pasó de Pruebas EC4 a Av. Blanco Galindo y conservó su nombre. | Pasó | `original` y `observed` |
| CO-06 | Rechazar nombre vacío en edición y conservar el original | HTTP 400. La consulta posterior devolvió el mismo nombre para el ID 13. | Pasó | `updateInput`, `original` y `observed` |
| CO-07 | Encontrar el complejo preparado en el listado | HTTP 200. Se encontró el ID 14 activo con su nombre original, ubicación Pruebas EC4 y contacto 70000000. | Pasó | `listedComplexes` y `original` |
| CO-08 | Dar de baja el complejo y conservarlo como inactivo | HTTP 204. El ID 15 pasó de activo a inactivo y siguió en el listado administrativo. | Pasó | `original.isActive` y `observed.isActive` |
| CA-01 | Guardar una cancha de Futsal a Bs 100/h | La lectura del ID 1 devolvió Cancha Norte, complejo 1, Futsal, Bs 100/h, activa. | Pasó | `alta-Cancha Norte` |
| CA-02 | Guardar una cancha de Padel a Bs 150/h | La lectura del ID 2 devolvió Cancha Sur, complejo 2, Padel, Bs 150/h, activa. | Pasó | `alta-Cancha Sur` |
| CA-03 | Rechazar una tarifa cero en el alta | HTTP 400 por el precio por hora. El nombre exclusivo siguió ausente del complejo 3. | Pasó | `CA-03-intento` y `CA-03-listado-posterior` |
| CA-04 | Editar el nombre y conservar el complejo | El ID 3 pasó a llamarse Cancha Principal y siguió asociado al complejo 4. | Pasó | `CA-04-lectura-posterior` |
| CA-05 | Actualizar la tarifa de Bs 100/h a Bs 120/h | Una nueva consulta devolvió Bs 120/h para la cancha 4. | Pasó | `CA-05-lectura-posterior` |
| CA-06 | Rechazar la edición a cero y conservar Bs 100/h | HTTP 400 con el mensaje `pricePerHour must be a positive number`. La cancha 5 conservó Bs 100/h. | Pasó | `CA-06-intento` y `CA-06-tarifa-posterior` |
| CA-07 | Encontrar la cancha con el complejo y la tarifa esperados | El listado administrativo incluyó la cancha 6, complejo 7, Futsal, Bs 100/h. | Pasó | `CA-07-fila` |
| CA-08 | Desactivar la cancha con una sola operación | La cancha 7 pasó de `isActive: true` a `isActive: false`. | Pasó | `CA-08-estado-antes` y `CA-08-estado-despues` |

## Sección 7 · Cobertura del backend

V8 registró la ejecución del proceso de Nest durante la misma corrida. c8 contabilizó los archivos compilados en `dist`, incorporó los archivos elegibles sin ejecutar y usó los mapas de fuentes para mostrar TypeScript. Los resultados incluyen el arranque del backend, la preparación de los datos y la limpieza de las fixtures. [Medición de Marcelo](../marcelo/evidencia-cobertura.json) · [Captura del resumen](../evidencias/cobertura-resumen.png)

| Métrica | Cubierto / total | Porcentaje |
| --- | ---: | ---: |
| Líneas | 6.604 / 11.095 | 59,52 % |
| Sentencias | 6.604 / 11.095 | 59,52 % |
| Funciones | 338 / 545 | 62,01 % |
| Ramas | 396 / 567 | 69,84 % |

En el caso de uso de baja de Complejo se ejecutaron 14 de 14 líneas y 3 de 4 ramas. En CO-08 el administrador dio de baja un complejo existente. La alternativa que lanza una excepción al no encontrarlo quedó pendiente. Para el PDF, inserta ambas capturas y utiliza este ejemplo para explicar cómo un archivo puede alcanzar el 100 % de sus líneas y el 75 % de sus ramas. [Captura del detalle de la baja](../evidencias/cobertura-baja-complejo.png)

## Comprobar el PDF y preparar la defensa

1. Confronta las filas de la matriz con el reporte de Mateo. El diseño contiene **1 proceso y 2 CRUD de 8 casos**. Las repeticiones de PR-01 verifican repetibilidad y cuentan como el mismo caso.
2. Comprueba que un lector pueda tomar un ID, encontrar el Gherkin de la sección 4, el código de la sección 5 y el resultado de la sección 6. Para CA-06 debería poder explicar por qué se necesita una segunda consulta después del rechazo.
3. Revisa que la sección 7 identifique los porcentajes de cobertura de código y la fuente de cada captura. En la defensa, prepárate para explicar qué significa que hayan aprobado los casos y cómo se obtuvo el porcentaje de líneas cubiertas.
4. Exporta el documento a PDF, abre el archivo exportado y comprueba que las tablas y capturas se lean completas. Verifica los enlaces y el acceso del docente a las versiones citadas. Comparte ese PDF con los cuatro integrantes para la entrega individual. [Repositorio del frontend](https://github.com/MateoDVE/Front-CanchasDeportivas) · [Repositorio del backend](https://github.com/MateoDVE/Back-CanchasDeportivas)

Para los anexos, abre en GitHub la revisión que contenga los archivos de `docs/ec4/evidencias/` y copia los enlaces permanentes a los resultados y las capturas. Un enlace permanente debe abrirse desde la cuenta del docente y conservar su contenido si el equipo realiza otra ejecución.

### Dos preguntas de práctica para cada integrante

| Integrante | Primera pregunta | Segunda pregunta |
| --- | --- | --- |
| Mateo | ¿Cómo demuestras que la reserva creada, pagada y anulada es la misma? | ¿Por qué cambia el saldo al validar el anticipo y qué consulta lo demuestra? |
| Marcelo | Si el nombre es inválido y el alta devuelve 400 sin ID, ¿cómo compruebas que no se creó el complejo? | ¿Qué proceso mediste y dónde ves una rama que quedó pendiente? |
| Robert | Si la edición devuelve 400, ¿cómo sabes qué tarifa quedó guardada? | ¿Qué ocurriría si la limpieza de CA-08 volviera a ejecutar `toggle` sobre la cancha inactiva? |
| Ostin | ¿Cómo puede el docente seguir CA-06 desde el Gherkin hasta el resultado observado? | ¿Qué diferencia hay entre 17 casos aprobados y el porcentaje de líneas cubiertas del backend? |
