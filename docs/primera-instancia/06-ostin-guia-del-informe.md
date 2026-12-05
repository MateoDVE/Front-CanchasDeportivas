# Ostin · Guía para elaborar el informe desde cero

## 1. Qué te corresponde

Tú escribes el informe. Mateo, Marcelo y Robert desarrollan las pruebas y te entregan código, datos y evidencias. Esta guía organiza lo que debes pedir, cómo contrastarlo y en qué sección usarlo. La entrega del curso es el **9 de diciembre de 2026**. Cada integrante debe presentar el PDF.

## 2. Qué necesitas antes de empezar

| Responsable | Material que necesitas recibir | Qué revisar al recibirlo |
|---|---|---|
| Mateo | Tres reservas con horario, código de reserva, total, anticipo y saldo, capturas de cliente y secretaría, ruta de los steps y Page Objects. También el reporte conjunto, comandos y commits. | Que se pueda seguir la misma reserva entre sesiones y que el saldo cero esté registrado antes de la anulación. |
| Marcelo | Dos matrices de Complejos, dos Happy Paths de consulta/baja, feature definitivo, definiciones, Page Object y evidencias de su bloque. | Que un rechazo de alta conserve el listado y uno de edición conserve los datos originales. |
| Robert | Dos matrices de Canchas, consulta/baja, feature definitivo, definiciones, Page Object y evidencias de su bloque. | Que se distinga la tarifa anterior de la nueva, que la baja muestre INACTIVA y que las acciones correspondan a controles reales. |

Para cada bloque, pide un ejemplo que haya costado implementar y cómo se resolvió o qué sigue abierto. Cada responsable debe validar las cifras, las capturas y la descripción de su parte antes de la exportación.

### Formato y fuentes

La *Guía para la presentación de trabajos académicos*, edición 2020 (archivo `GUIAUCB2020.pdf` en Descargas), capítulo 2, fija hoja carta, Times New Roman 12, interlineado 1,5, margen izquierdo de 3,5 cm y restantes de 3 cm. Indica numeración inferior derecha y tablas y figuras centradas con número, título y fuente. La carátula y los datos del equipo tienen un antecedente en el informe EC4 entregado al mismo docente. La referencia a la guía local es para el equipo. En el PDF de entrega usa enlaces que pueda abrir el docente.

## 3. Qué hacer paso a paso

1. **Abre un documento en blanco.** Configura su formato y crea los nueve títulos de la consigna en orden. En la portada coloca los datos del curso y del equipo. Puedes empezar la introducción y la descripción funcional con tus propias palabras mientras se implementan las pruebas.
2. **Organiza lo que vayas recibiendo.** Usa el ID como llave para encontrar escenario, código y evidencia. Pide el enlace de la versión exacta a cada compañero y guarda por separado las distintas corridas.
3. **Redacta el diseño y la implementación.** Usa los features para explicar el comportamiento, los ejemplos para indicar las entradas y los steps para explicar cómo actuó el navegador. La captura de arquitectura debe ser del árbol de la suite ya integrada.
4. **Completa ejecución y conclusiones.** Cuando Mateo entregue el reporte conjunto, contrástalo con las filas individuales. Describe lo que se observó, qué dato lo demuestra y qué dificultad real explica alguna decisión del equipo.
5. **Prepara la entrega individual.** Valida con los tres responsables sus apartados, exporta el PDF y comprueba que cada integrante pueda abrirlo y acceder a los anexos.

### Qué desarrollar en cada sección

| Sección de la consigna | Insumos y comprobación |
|---|---|
| 1. Portada | Usa la carátula institucional y confirma proyecto, integrantes, docente, asignatura y fecha. El informe EC4 anterior sirve para confirmar nombres. Actualiza el título a «Behavior Driven Development con pruebas UI Based y POM» e identifica al integrante que entrega, cuando corresponda. |
| 2. Introducción | Explica con tus palabras qué problema resuelve SportReserva, quiénes lo usan y qué pregunta de calidad responde esta entrega. Delimita las tres áreas evaluadas. |
| 3. Desarrollo del sistema | Describe la selección de horario, anticipo, validación, cobro y anulación. Explica las acciones de administración sobre Complejos y Canchas y por qué las bajas son lógicas. Apóyate en pantallas reales. |
| 4. Formulación de escenarios | Agrupa el Gherkin por proceso, entidad y operación. Por atributo de los CRUD muestra clases, valores límite y datos elegidos. Coloca el escenario y sus Ejemplos en tablas, con ID y resultado esperado. Explica el modelo Pairwise y las restricciones que sí usó el equipo. |
| 5. Arquitectura interna | Captura el árbol real del repositorio después de integrar las pruebas. Explica para qué sirve cada carpeta a través de un caso concreto. La captura debe permitir leer las rutas. |
| 6. Step Definitions | Por escenario, relaciona el paso Gherkin, un fragmento auténtico de TypeScript, la ruta al Page Object y la comparación de pantalla que decide el resultado. Cuando varios ejemplos comparten definición, lista sus IDs en la misma tabla y muestra el código una vez. |
| 7. Ejecución | Usa el registro individual y el reporte conjunto. Por fila consigna entradas o referencia de datos, esperado, observado, estado y evidencia. Distingue los intentos originales de las repruebas. Especifica navegador, entorno, fecha y commits. |
| 8. Conclusiones y lecciones | Redacta a partir de lo que ocurrió. Identifica un comportamiento comprobado, una dificultad concreta y el cambio introducido en la prueba. Si hubo un fallo pendiente, explica su efecto sobre el alcance. |
| 9. Anexos | Incluye enlaces a frontend y backend, commit evaluado, matrices, reporte, capturas y guía de ejecución. Abre los enlaces con permisos equivalentes a los del docente. |

## 4. Ejemplo guiado

**Cómo seguir CA-U-05 por el informe.** En la sección 4, localiza en la matriz de Robert la fila con tarifa anterior 150 Bs/h y nueva 0 Bs/h. En la sección 5, identifica en el árbol real dónde están el feature, los steps y el Page Object de Canchas. En la sección 6, pide a Robert que te señale el paso que pulsa «Guardar Precio» y la comparación que relee la tarifa después de recargar. Cita el código efectivamente utilizado.

En la sección 7 busca CA-U-05 en la corrida de Mateo. Para completar «Observado», lee el aviso y la tarifa posterior en los adjuntos del caso. Si solo recibes la pantalla del aviso, pide la evidencia de la fila recargada. Hasta que exista una corrida, puedes escribir el **resultado esperado** y mantener el **observado** pendiente. Aplica el mismo procedimiento a PR-H-02 y CO-U-08 para que las tres partes del informe sean comparables.

## 5. Cómo comprobar tu trabajo

1. Abrir el [registro de 62 IDs diseñados](05-registro-de-ejecucion.md) y contrastarlo con los títulos de la corrida. Si el equipo modifica las matrices, actualizar IDs, cobertura y total esperado en las guías antes de cerrar el informe.
2. Revisar la fila de cada caso. Un cero como precio puede producir un caso aprobado si el rechazo y la conservación del registro coinciden con lo esperado. Una prueba omitida o bloqueada conserva tal estado hasta que exista una ejecución posterior.
3. Contrastar al menos una evidencia de cada operación con el código y el dato correspondiente. Una captura del reporte general acredita el resumen. Las filas y adjuntos identificables permiten comprobar cada resultado.
4. Validar la suma de aprobadas, fallidas, pendientes, omitidas y bloqueadas contra los IDs únicos. Las repruebas se describen por intento y cada ID cuenta una sola vez en el resumen final. El reporte EC4 de integración sirve de antecedente histórico.
5. Abrir el PDF exportado, revisar tablas partidas y legibilidad de capturas, probar los enlaces y compartir la versión final con el equipo para su entrega individual.

## 6. Qué entregar y a quién

**A cada responsable técnico:** remite sus tablas del informe para que coteje IDs, datos y comportamiento con el reporte. **A los cuatro integrantes:** entrega el PDF final con las nueve secciones, anexos legibles y enlaces al código y a la corrida evaluada. Indica qué versión corresponde entregar el 9 de diciembre y conserva el original editable para atender observaciones.

**Repositorios configurados en el proyecto:** [frontend y pruebas](https://github.com/MateoDVE/Front-CanchasDeportivas) y [backend](https://github.com/MateoDVE/Back-CanchasDeportivas). Agrega los permalinks de los commits efectivamente probados cuando Mateo entregue la corrida.

## 7. Qué explicar en la defensa

- **A Mateo:** ¿Cómo demuestra que el pago y la anulación pertenecen a la misma reserva y qué importe debía tener antes de anular?
- **A Marcelo:** ¿Cómo se derivó un ejemplo Pairwise a partir de dos campos y cómo comprueba que un rechazo conserva el complejo?
- **A Robert:** ¿Qué dato del ajuste de tarifa es precondición, cuál se escribe y qué aparece después de recargar?
- **Para tu parte:** Elige un ID y recorre escenario, datos, implementación, evidencia y resultado. Explica exactamente qué parte del comportamiento respalda esa evidencia.
