# EC4 de SportReserva · Plan de trabajo y reparto

**Entrega individual del informe según la guía UCB.** El equipo probará con Playwright y Gherkin las funcionalidades existentes de SportReserva. Este documento describe las tareas y los resultados esperados. Los resultados observados se registrarán al ejecutar las pruebas.

| Responsable | Trabajo asignado | Entregable |
| --- | --- | --- |
| Mateo | Configuración BDD, proceso de reserva y ejecución conjunta | Escenario PR-01, pasos en TypeScript, reporte de los 17 casos y commit probado |
| Marcelo | CRUD de Complejo y medición de cobertura del backend | Ocho casos con sus pasos y resultados, reporte de cobertura y capturas |
| Robert | CRUD de Cancha | Ocho casos con sus pasos y resultados, incluida la verificación de la baja lógica |
| Ostin | Exclusivamente el informe | Redacta las nueve secciones y comparte el PDF con el equipo para la entrega individual |

## Cómo convertir un caso en una prueba de integración

1. **Dado** establece el estado inicial mediante la API. Crear los datos propios del escenario, iniciar sesión con el rol correspondiente y guardar los IDs devueltos.
2. **Cuando** ejecuta la operación que se quiere comprobar. Guardar la respuesta HTTP en el contexto de ese escenario para que el paso siguiente pueda inspeccionarla.
3. **Entonces** comprueba tanto la respuesta como el estado del sistema. Para un alta, consultar el registro creado. Para un cambio rechazado, volver a leer el registro y comparar su valor con el que tenía antes.
4. Incluir el ID en el nombre de cada escenario o en cada fila de ejemplos para reconocerlo en el reporte. Cada CRUD suma dos altas válidas, un alta inválida, dos cambios válidos, un cambio inválido, una consulta y una baja. Con PR-01 son **17 ejecuciones**.
5. Preparar datos independientes por ejecución. Evitar que un caso de consulta dependa del éxito de un caso de alta anterior. Al terminar, retirar los datos propios según el mecanismo que ya utiliza la fixture.

## Mateo · Proceso principal y ejecución conjunta

1. Configurar Playwright para ejecutar los archivos Gherkin en español con sus definiciones de pasos en TypeScript. Compartir con Marcelo y Robert el comando de ejecución, la ubicación de los archivos y cómo preparar las sesiones de prueba. Usar el cliente HTTP de Playwright para realizar peticiones a la API.
2. Implementar **PR-01** en `reserva.feature`. Usar una cancha activa y un horario futuro disponible. Conservar el ID de la reserva durante todo el recorrido. Las cuatro filas siguientes forman **un único caso exitoso**.

   | Acción | Comprobación |
   | --- | --- |
   | El cliente reserva la cancha | La reserva queda temporal. Guardar su ID y total. |
   | El cliente presenta el comprobante del anticipo | El pago queda pendiente de validación y el saldo conserva el total. |
   | El personal autorizado valida el anticipo | La reserva queda confirmada y el saldo es el total menos el importe validado. |
   | El personal registra el pago exacto del saldo y luego se solicita una anulación válida | Verificar primero el saldo en cero y después el estado cancelado de esa misma reserva. |

3. Coordinar con Marcelo el inicio de la medición de cobertura. Ejecutar los tres archivos de escenarios sobre el mismo commit. Guardar el comando, reporte de Playwright y resultado por ID, incluidos fallos u omisiones.
4. Entregar a Ostin el código de PR-01, la evidencia de sus transiciones y el reporte conjunto.

### Cómo dejar el entorno listo para los demás

- Partir de [la configuración de Playwright](../playwright.config.ts) y de las fixtures de [reservas](../e2e/fixtures/reservas.ts) y [administración](../e2e/fixtures/administracion.ts). Revisar cómo preparan los usuarios, los contextos HTTP por rol y los datos de prueba. Reutilizar solo la preparación que corresponda al escenario.
- Configurar un adaptador que vincule los archivos Gherkin con Playwright. Proponer un archivo por bloque y sus pasos TypeScript asociados. Documentar el comando real que descubre los escenarios y el que los ejecuta. Si el adaptador genera pruebas intermedias, incluir esa generación antes de la ejecución.
- Comprobar la configuración ejecutando primero un solo ID. Marcelo y Robert deben poder repetirlo desde el repositorio con las mismas instrucciones. Para la ejecución conjunta, comprobar en el listado del corredor que aparecen PR-01, CO-01 a CO-08 y CA-01 a CA-08 una sola vez cada uno.

### Cómo observar el pago y la anulación

Crear la reserva mediante `POST /api/v1/reservations`. Conservar el contexto de cliente para sus consultas y usar el de secretaría para validar el comprobante y registrar el cobro. Consultar `GET /api/v1/reservations/:id/balance` antes y después de validar el anticipo. Calcular el importe del último pago a partir del saldo observado. Antes de anular, guardar la evidencia del saldo en cero. Después de la anulación, consultar `GET /api/v1/reservations/:id/status` y comparar el ID y el estado. Los [pasos de pagos del EC3](../e2e/helpers/pagos.ts) sirven de referencia para preparar las sesiones y leer los datos.

## Marcelo · CRUD de Complejo y cobertura

Implementar estos casos en `complejos.feature`. Preparar registros de prueba independientes. En cada entrada inválida, mantener válidos los demás campos.

| ID | Operación | Entrada y resultado esperado |
| --- | --- | --- |
| CO-01 | Insertar | Crear Complejo Norte con ubicación y contacto válidos. Consultar el ID y comparar los campos. |
| CO-02 | Insertar | Crear Complejo Sur con otra ubicación y contacto válidos. Consultar y verificar sus datos. |
| CO-03 | Insertar | Enviar un nombre vacío. Comprobar el rechazo y la ausencia de un alta parcial. |
| CO-04 | Actualizar | Cambiar el nombre de un complejo. Consultar el mismo ID y verificar el nuevo nombre. |
| CO-05 | Actualizar | Cambiar la ubicación. Consultar el ID y verificar la nueva ubicación. |
| CO-06 | Actualizar | Enviar un nombre vacío. Comprobar el rechazo y que el registro conserve su nombre anterior. |
| CO-07 | Consultar | Localizar por ID un complejo preparado y comparar nombre, ubicación y contacto. |
| CO-08 | Dar de baja | Ejecutar `DELETE /api/v1/admin/complexes/:id` sobre un complejo activo y consultar su estado inactivo. |

**Cobertura del backend.** Preparar la herramienta de medición e iniciar el backend instrumentado antes de que Mateo ejecute los 17 casos. Al terminar, guardar el reporte, los comandos, el alcance medido y una captura donde se lean los porcentajes de líneas, ramas, funciones y sentencias. Explicar con un ejemplo qué código se recorrió y qué parte quedó pendiente.

### Cómo implementar y verificar los casos de Complejo

- Usar una sesión de administrador y la ruta base `/api/v1/admin/complexes`. Crear con `POST`, listar con `GET`, actualizar con `PUT /:id` y dar de baja con `DELETE /:id`, relativos a esa ruta. Para las consultas del escenario, buscar el ID propio en el listado administrativo.
- En CO-03, usar una ubicación distintiva del intento. Consultar primero que esa ubicación esté libre, enviar el nombre vacío, comprobar el rechazo de validación y volver a consultar la ubicación. Esto permite detectar un alta parcial incluso cuando la respuesta de error carece de ID.
- En CO-06, guardar el nombre original antes de enviar el cambio. Comprobar el rechazo y recuperar el registro por su ID para comparar el nombre. En CO-08, preparar un complejo activo propio y verificar que el sistema lo deja inactivo.
- Entregar a Ostin el archivo Gherkin, los pasos asociados y una fila de resultado por ID. Adjuntar una evidencia de rechazo donde se vean el dato inválido y la consulta posterior.

### Cómo obtener la cobertura de esa misma ejecución

1. Seleccionar y documentar una herramienta de cobertura de Node compatible con el arranque del backend. Configurar la salida del reporte en una carpeta dedicada al EC4 y definir los módulos incluidos. Si se ejecuta JavaScript compilado, verificar que el reporte permita identificar los archivos fuente correspondientes.
2. Iniciar la API bajo la herramienta, apuntar el cliente de Playwright a esa instancia y avisar a Mateo cuando esté lista. Partir de una medición limpia para que el reporte corresponda a los escenarios del EC4.
3. Cuando Mateo termine la corrida conjunta, finalizar la recolección según la herramienta. Abrir el reporte y verificar que aparezcan archivos del backend recorridos por los escenarios. Si aparece vacío, revisar la instancia a la que apuntó Playwright y qué proceso se instrumentó.
4. Entregar una captura del resumen y otra de un archivo que permita explicar una línea o rama cubierta o pendiente. Anotar el comando utilizado, los commits de frontend y backend y el alcance para que Ostin pueda vincular la cobertura con esa corrida.

## Robert · CRUD de Cancha

Implementar estos casos en `canchas.feature`. Preparar un complejo propio para asociar las canchas. Usar una consulta posterior para verificar lo que realmente quedó guardado.

| ID | Operación | Entrada y resultado esperado |
| --- | --- | --- |
| CA-01 | Insertar | Crear una cancha de Futsal a Bs 100/h. Consultar el ID y verificar complejo, deporte y tarifa. |
| CA-02 | Insertar | Crear una cancha de Padel a Bs 150/h. Consultar el ID y verificar sus datos. |
| CA-03 | Insertar | Enviar precio cero con los demás campos válidos. Comprobar el rechazo y la ausencia de un alta parcial. |
| CA-04 | Actualizar | Cambiar el nombre. Consultar el mismo ID y verificar el nuevo nombre. |
| CA-05 | Actualizar | Cambiar la tarifa de Bs 100/h a Bs 120/h. Consultar el ID y verificar la tarifa. |
| CA-06 | Actualizar | Enviar precio cero. Comprobar el rechazo y consultar que se conserva la tarifa anterior. |
| CA-07 | Consultar | Localizar por ID la cancha preparada y verificar el complejo asociado y la tarifa. |
| CA-08 | Dar de baja | Partir de una cancha activa, ejecutar una vez `PATCH /api/v1/admin/courts/:id/toggle` y verificar que queda inactiva. |

### Cómo implementar y verificar los casos de Cancha

- Preparar un complejo activo con la fixture de administración y guardar su ID real. Enviar ese ID en las altas de cancha. Trabajar con el listado administrativo de `/api/v1/admin/courts` para poder comprobar también la baja lógica.
- Usar `POST /api/v1/admin/courts` para las altas y `PUT /api/v1/admin/courts/:id` para las ediciones. Para CA-03, dar un nombre distintivo a la cancha y consultar su ausencia en el complejo después del rechazo.
- En CA-06, comparar la tarifa antes y después mediante una nueva lectura. En CA-08, comprobar primero que la cancha está activa, llamar a `toggle` una sola vez y buscarla de nuevo en el listado administrativo. Una segunda llamada invertiría el estado que se quiere demostrar.
- Entregar a Ostin los ocho resultados y una evidencia que permita seguir el ID de una cancha desde su preparación hasta la verificación posterior a la operación.

Ejemplo para redactar CA-06 en el archivo de escenarios:

```gherkin
# language: es
Característica: Administración de canchas

  Escenario: CA-06 Conservar la tarifa cuando se rechaza un precio cero
    Dado que el administrador tiene una cancha con tarifa de 100 Bs por hora
    Cuando intenta cambiar la tarifa de esa cancha a 0 Bs por hora
    Entonces la API rechaza el cambio por precio inválido
    Y al consultar la misma cancha su tarifa sigue siendo 100 Bs por hora
```

El primer paso guarda el ID y la tarifa inicial. El segundo envía la petición y conserva la respuesta. Los dos últimos comprueban el error de validación y consultan por separado el valor persistido. Si cualquiera de las dos comprobaciones falla, registrar el dato observado.

## Ostin · Informe y entrega individual

Ostin reúne los aportes y redacta el informe según la guía UCB. Por cada caso, el responsable técnico le entrega el ID, el Gherkin, el código de los pasos, una explicación de qué comprueba, el resultado esperado, el observado y la referencia a la evidencia. Cada responsable aporta también una dificultad real y lo que aprendió al resolverla.

| Sección obligatoria | Qué incorpora Ostin |
| --- | --- |
| 1. Portada | Completar los datos de identificación exigidos por la guía UCB. |
| 2. Introducción | Propósito de SportReserva y objetivo de las pruebas de integración. |
| 3. Desarrollo del sistema | Actores, relación entre Complejo y Cancha y recorrido de reserva, pago y anulación. |
| 4. Formulación de escenarios | Código Gherkin agrupado en tablas por proceso y CRUD, con sus ID y entradas. |
| 5. Definiciones de pasos | Código TypeScript y descripción de cómo cada paso prepara datos, ejecuta la acción o comprueba el resultado. |
| 6. Ejecución | Resultado real de cada uno de los 17 casos y referencia al reporte de Mateo. |
| 7. Cobertura | Herramienta, módulos medidos, capturas, porcentajes e interpretación aportados por Marcelo. |
| 8. Conclusiones y lecciones aprendidas | Hallazgos, dificultades y aprendizajes que el equipo pueda explicar a partir de la ejecución. |
| 9. Anexos | Enlaces a los repositorios accesibles al docente, al commit probado y a las evidencias. |

Antes de distribuir el PDF, Ostin coteja los 17 ID con el reporte de Mateo, verifica los porcentajes contra la captura de Marcelo y abre los enlaces de los anexos.

### Cómo pasar de las evidencias al informe

1. Preparar una matriz con una fila por ID y estas columnas: responsable, entrada, resultado esperado, resultado observado, estado y enlace a la evidencia. Copiar el resultado observado del reporte o de las comprobaciones adjuntas. Identificar los casos pendientes u omitidos hasta recibir su ejecución.
2. Usar CA-06 como modelo de trazabilidad. En escenarios, mostrar la tarifa original y el precio inválido. En definiciones, señalar qué código envía el cambio y cuál vuelve a consultar. En ejecución, transcribir el estado HTTP y la tarifa que Robert realmente observó. Aplicar el mismo criterio a los otros ID.
3. En cobertura, transcribir los porcentajes de la captura de Marcelo y explicar qué módulos incluye la medición. En ejecución, indicar cuántos casos aprobó Playwright. Así el lector puede responder por separado qué comportamientos funcionaron y qué partes del código se recorrieron.
4. Revisar que los enlaces de los anexos abran el commit y los archivos citados, que las capturas sean legibles en el PDF y que el docente tenga acceso al repositorio. Compartir el informe con los integrantes para su entrega individual.

## Orden de trabajo del equipo

1. **Preparación.** Mateo comparte la configuración y un caso ejecutable. En paralelo, Marcelo y Robert escriben sus escenarios y Ostin prepara la matriz de evidencias.
2. **Ejecución por bloque.** Cada responsable técnico ejecuta y revisa sus casos. Ante un fallo, conserva el esperado, el observado y la petición que permite identificar el problema.
3. **Ejecución conjunta.** Con los tres bloques integrados, Marcelo inicia la medición del backend y Mateo ejecuta los 17 casos. Ambos identifican la misma corrida en sus reportes.
4. **Cierre.** Los tres responsables entregan sus evidencias a Ostin. Ostin coteja la matriz con los reportes, completa las nueve secciones y distribuye el informe. Cada integrante prepara dos respuestas para la defensa usando ejemplos de su bloque.
