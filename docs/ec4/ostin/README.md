# Ostin · Preparar el informe del EC4

Tu responsabilidad es redactar el informe según la guía UCB, comprobar que las evidencias se puedan rastrear hasta el código y distribuir el PDF para la entrega individual. Mateo, Marcelo y Robert ejecutan las pruebas y te entregan sus resultados.

## Qué recibir de cada compañero

| Persona | Material que debes recibir | Cómo revisarlo |
| --- | --- | --- |
| Mateo | `reserva.feature`, pasos de PR-01, reporte HTML y JSON de Playwright de la corrida conjunta, ambiente y commits. | Comprueba que las cinco lecturas del recorrido pertenecen a la misma reserva. En el reporte conjunto, localiza cada uno de los 17 ID. |
| Marcelo | Gherkin y pasos de CO-01 a CO-08, resultados individuales, evidencia de un rechazo y una baja lógica. También el resumen de cobertura, dos capturas y el alcance medido. | En CO-08 debe poder verse cómo se comprobó que el mismo complejo quedó inactivo. Vincula la cobertura con la instancia a la que apuntó Mateo. |
| Robert | Gherkin y pasos de CA-01 a CA-08, resultados individuales y consultas posteriores. | En CA-06, busca el precio enviado y la lectura posterior de la tarifa. En CA-08, verifica que el cambio de activo a inactivo corresponde al mismo ID. |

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

## Matriz para completar con la corrida final

Sustituye cada guion por un dato obtenido del reporte conjunto. En «Observado» registra un valor verificable, como HTTP 400 y tarifa posterior de Bs 100. Un caso de entrada inválida **aprueba** si la API rechaza el dato y la comprobación posterior confirma el estado esperado. Usa `Pendiente` si el caso aún no se ha ejecutado y `Omitido` si aparece así en el reporte.

| ID | Comportamiento esperado | Observado | Estado | Evidencia |
| --- | --- | --- | --- | --- |
| PR-01 | Reservar, validar anticipo, pagar el saldo y anular la misma reserva | — | — | — |
| CO-01 | Guardar y recuperar el primer complejo válido | — | — | — |
| CO-02 | Guardar y recuperar el segundo complejo válido | — | — | — |
| CO-03 | Rechazar nombre vacío en alta y comprobar ausencia del registro | — | — | — |
| CO-04 | Conservar el nuevo nombre tras la edición | — | — | — |
| CO-05 | Conservar la nueva ubicación tras la edición | — | — | — |
| CO-06 | Rechazar nombre vacío en edición y conservar el original | — | — | — |
| CO-07 | Encontrar en el listado el complejo esperado por ID | — | — | — |
| CO-08 | Conservar el complejo como inactivo tras su baja | — | — | — |
| CA-01 | Guardar y recuperar la primera cancha en su complejo | — | — | — |
| CA-02 | Guardar y recuperar la segunda cancha en su complejo | — | — | — |
| CA-03 | Rechazar tarifa cero en alta y comprobar ausencia del registro | — | — | — |
| CA-04 | Conservar el nuevo nombre de la cancha | — | — | — |
| CA-05 | Conservar la nueva tarifa de la cancha | — | — | — |
| CA-06 | Rechazar tarifa cero en edición y conservar la anterior | — | — | — |
| CA-07 | Encontrar por ID la cancha, el complejo y la tarifa esperados | — | — | — |
| CA-08 | Conservar la cancha como inactiva tras su baja | — | — | — |

**Ejemplo con evidencia disponible.** En la corrida individual de Mateo, PR-01 pasó con repositorios en memoria. Tras crear la reserva, presentar el comprobante, validar el anticipo, cobrar y anular, los saldos observados fueron Bs 100, 100, 75, 0 y 0. Puedes usarlo como ejemplo de lectura de un adjunto. Para la matriz final usa los datos de la corrida conjunta y su ambiente real. [Evidencia individual de PR-01](../mateo/evidencia-pr-01.json)

## Comprobar el PDF y preparar la defensa

1. Confronta las filas de la matriz con el reporte de Mateo. El diseño contiene **1 proceso y 2 CRUD de 8 casos**. Las repeticiones de PR-01 verifican repetibilidad y cuentan como el mismo caso.
2. Comprueba que un lector pueda tomar un ID, encontrar el Gherkin de la sección 4, el código de la sección 5 y el resultado de la sección 6. Para CA-06 debería poder explicar por qué se necesita una segunda consulta después del rechazo.
3. Revisa que la sección 7 identifique los porcentajes de cobertura de código y la fuente de cada captura. En la defensa, prepárate para explicar qué significa que hayan aprobado los casos y cómo se obtuvo el porcentaje de líneas cubiertas.
4. Exporta el documento a PDF, abre el archivo exportado y comprueba que las tablas y capturas se lean completas. Verifica los enlaces y el acceso del docente a las versiones citadas. Comparte ese PDF con los cuatro integrantes para la entrega individual. [Repositorio del frontend](https://github.com/MateoDVE/Front-CanchasDeportivas) · [Repositorio del backend](https://github.com/MateoDVE/Back-CanchasDeportivas)

Las carpetas donde Playwright y c8 escriben sus reportes son locales. Para que el docente pueda abrir las evidencias desde el PDF, el equipo puede guardar en `docs/ec4/evidencias/` el resumen por ID, el resumen de cobertura y las capturas con datos de prueba. En los anexos, enlaza esos archivos y el código de los escenarios en la revisión de Git que el equipo entregue.

### Dos preguntas de práctica para cada integrante

| Integrante | Primera pregunta | Segunda pregunta |
| --- | --- | --- |
| Mateo | ¿Cómo demuestras que la reserva creada, pagada y anulada es la misma? | ¿Por qué cambia el saldo al validar el anticipo y qué consulta lo demuestra? |
| Marcelo | Si el nombre es inválido y el alta devuelve 400 sin ID, ¿cómo compruebas que no se creó el complejo? | ¿Qué proceso mediste y dónde ves una rama que quedó pendiente? |
| Robert | Si la edición devuelve 400, ¿cómo sabes qué tarifa quedó guardada? | ¿Qué ocurriría si la limpieza de CA-08 volviera a ejecutar `toggle` sobre la cancha inactiva? |
| Ostin | ¿Cómo puede el docente seguir CA-06 desde el Gherkin hasta el resultado observado? | ¿Qué diferencia hay entre 17 casos aprobados y el porcentaje de líneas cubiertas del backend? |
