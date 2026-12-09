# SportReserva · Plan de trabajo de primera instancia

Para preparar la demostración, consulta la [guía de comandos, código y cobertura](README-defensa-comandos.md).

**Entrega del curso: miércoles 9 de diciembre de 2026.** El equipo continúa con SportReserva y prepara pruebas de interfaz con Playwright, Gherkin y el patrón Page Object Model (POM). El alcance comprende la reserva de una cancha con su pago y anulación y los CRUD de Complejos y Canchas. Ostin redacta el informe desde cero. Cada integrante entrega el PDF que solicita la consigna.

## Implementación disponible

La [suite de Mateo](../../ui-bdd) contiene los tres Happy Paths de reserva. La [guía de ejecución](01-mateo-reservas.md) incluye la preparación del entorno y un comando para cada ID. Ostin puede consultar las [capturas y el reporte archivado](evidencias-mateo/README.md).

**Para Marcelo y Robert.** Agreguen su archivo Gherkin en `ui-bdd/features/`, su Page Object en `ui-bdd/pages/` y sus definiciones en `ui-bdd/steps/`. Desde el archivo de pasos importen `Given`, `When` y `Then` de `../fixtures`. La fixture `adminPage` entrega una página con sesión administrativa. Úsenla para abrir `/admin` y operar la pantalla. Para preparar un registro pueden usar `sesiones.adminApi`, cuya URL base ya termina en `/api/v1/`. Las rutas relativas de preparación comienzan con `admin/`. Cada comando levanta un backend local nuevo. Den a los registros un identificador propio para que dos escenarios de la misma corrida no compartan datos por accidente.

## Reparto de responsabilidades

| Responsable | Parte asignada | Qué debe entregar al equipo |
|---|---|---|
| [Mateo](01-mateo-reservas.md) | Proceso principal, configuración de Playwright BDD para navegador e integración | Tres Happy Paths completos con importes y estados por reserva, fixtures por rol, comando reproducible y reporte conjunto. |
| [Marcelo](02-marcelo-complejos.md) | CRUD de Complejos | Esquemas de alta y edición, 30 filas Pairwise y dos Happy Paths para consulta y baja. Código POM, resultados y evidencias de sus 32 casos. |
| [Robert](03-robert-canchas.md) | CRUD de Canchas | Esquemas de alta y ajuste de tarifa, 25 filas Pairwise y dos Happy Paths para consulta y baja. Código POM, resultados y evidencias de sus 27 casos. |
| [Ostin](06-ostin-guia-del-informe.md) | Autor del informe y responsable de preparar el PDF | Redacción de las nueve secciones a partir del código y la corrida entregados por sus compañeros. Conciliación de resultados, anexos y comprobación del acceso del docente. |

**Documentos comunes.** Las [cuatro matrices](04-matrices-pairwise.md) contienen los factores, los valores límite, la cobertura por pares y las tablas de ejemplos. El [registro de ejecución](05-registro-de-ejecucion.md) contiene los 62 IDs diseñados. El número 62 corresponde a este diseño del equipo. La consigna fija tres entradas para el proceso principal y deja que los datos de los CRUD se deriven de Pairwise.

## Cómo trabajar juntos desde el primer día

Las cuatro guías siguen siete apartados en el mismo orden: responsabilidad, preparación, trabajo paso a paso, ejemplo guiado, comprobación, entrega y defensa. Empiecen por su ejemplo guiado. Les permitirá acordar cómo se ve un caso terminado antes de repetir el recorrido con todos los datos.

| Orden | Quién actúa | Qué hace | Qué recibe el siguiente integrante |
|---|---|---|---|
| 1 | Mateo | Publica la configuración BDD de navegador, el entorno de prueba y cómo abrir una sesión por rol. | Marcelo y Robert pueden abrir el panel y registrar sus archivos. Ostin conoce la estructura propuesta. |
| 2 | Mateo, Marcelo y Robert | Prueban respectivamente PR-H-02, CO-U-08 y CA-U-05. Cada uno enlaza el dato del escenario con el control real y la comprobación posterior. | El equipo dispone de tres ejemplos para revisar que usa el mismo criterio de POM y evidencia. |
| 3 | Cada responsable técnico | Completa sus demás casos y registra lo que ocurrió por ID. Comparte con Mateo el código y con Ostin el material trazable. | Mateo puede descubrir y ejecutar el conjunto. Ostin puede redactar las secciones de escenarios e implementación. |
| 4 | Mateo y Ostin | Mateo archiva la corrida conjunta. Ostin compara sus IDs y resultados con las filas entregadas. Cada responsable aclara las diferencias de su bloque. | Ostin cuenta con la evidencia que necesita para cerrar los resultados y el PDF. |

### Qué significa cada término al implementar un caso

- **Feature:** archivo en el que el equipo describe el comportamiento en Gherkin. Dado fija el punto de partida, Cuando describe la acción del usuario y Entonces expresa el resultado comprobable. Una fila de Ejemplos produce una ejecución del esquema.
- **Step definition:** función TypeScript que conecta una frase del escenario con la automatización. Una expresión que coincide con la misma frase en dos archivos puede causar ambigüedad. Compartan una definición cuando la acción sea idéntica o mencionen explícitamente la entidad si el comportamiento cambia.
- **Page Object:** código que sabe encontrar y operar los controles de una pantalla. Por ejemplo, la definición de «ajustar el precio» recibe la tarifa y el Page Object sabe encontrar la fila de la cancha, abrir el diálogo y guardar.
- **Fixture:** preparación reutilizable del estado inicial, como disponer de una cancha activa a 150 Bs/h. Así cada prueba puede repetirse individualmente.
- **Pairwise:** selección de filas que recorre cada par permitido de valores de dos factores. Los niveles salen de las clases de equivalencia y los valores límite. En las matrices del equipo se excluyen combinaciones con dos entradas inválidas simultáneas para poder atribuir cada rechazo.

### Ficha común que recibe Ostin

| Dato | Qué debe escribir o adjuntar el responsable |
|---|---|
| Identificación | ID del ejemplo, responsable, operación y enlace al feature en el commit evaluado. |
| Punto de partida y datos | Rol, registro preparado, estado original y valores exactos utilizados. Para una reserva, anotar fecha, horario y código. |
| Implementación | Frase Gherkin, definición del paso, método del Page Object y comprobación que lee la pantalla. Indicar archivo y método para que Ostin pueda encontrarlos. |
| Resultado | Esperado, observado y estado del caso en el [registro común](05-registro-de-ejecucion.md). Si se esperaba un rechazo, explicar qué ocurrió con el registro después del intento. |
| Ejecución reproducible | Comando para ese ID, fecha de la corrida, versiones de frontend y backend y enlace al reporte o adjunto. Diferenciar intentos si hubo reprueba. |

Una evidencia se puede nombrar, por ejemplo, `CA-U-05-tarifa-tras-recarga.png` dentro de la carpeta de su corrida. El nombre enlaza el archivo con el caso; el contenido debe permitir leer el valor y reconocer la cancha. Ostin puede usar esta ficha para sus tablas sin volver a pedir a cada compañero una descripción distinta.

## Arquitectura que debe implementar el equipo

Partir de la configuración [BDD de EC4](../../ec4/playwright.config.ts) para el idioma y el registro de pasos y de la [configuración UI de EC3](../../playwright.config.ts) para el navegador, la URL del frontend y las evidencias. EC4 apunta a la API. La suite de esta instancia debe abrir la aplicación Angular y ejecutar la acción bajo evaluación mediante controles visibles.

Distribución implementada bajo `ui-bdd/` en el repositorio del frontend:

| Carpeta o archivo | Responsable | Qué reside allí |
|---|---|---|
| `features/` | Cada responsable técnico | Un archivo por dominio. El título identifica el caso y los datos variables aparecen en Ejemplos. |
| `steps/` | Cada responsable técnico | Expresiones Dado/Cuando/Entonces. Reciben valores, llaman a los Page Objects y comparan resultados visibles. |
| `pages/` | Cada responsable técnico | Localizadores y acciones de cada pantalla. Acotar «Editar», «Cancelar» o «Deshabilitar» a la tarjeta, fila o diálogo que corresponda. |
| `fixtures.ts` y `data/` | Mateo coordina con Marcelo y Robert | Sesiones por rol, datos aislados y conversión de los códigos de las matrices en entradas reales. La API puede preparar precondiciones y limpiar datos del entorno de pruebas. |
| `playwright.config.ts` | Mateo | Apuntar al frontend, registrar los pasos con playwright-bdd, guardar reporte y adjuntos e indicar el comando probado. |

## Secuencia de trabajo sugerida

1. **5 de diciembre.** Mateo acuerda nombres de carpetas y contratos de fixtures. Marcelo y Robert revisan las matrices frente a sus pantallas. Ostin prepara su propio documento y organiza el material que necesitará.
2. **6 de diciembre.** Cada responsable técnico completa un recorrido vertical y lo revisa con un compañero. El recorrido debe pasar de Gherkin a un step, a un Page Object y a una comprobación visible. Entregar a Ostin un ejemplo de esa relación.
3. **7 de diciembre.** Completar casos, ejecutar por ID y guardar evidencias en carpetas por corrida. Comprobar que cada ID puede repetirse sobre datos propios.
4. **8 de diciembre.** Mateo integra, compara los casos descubiertos con el registro y ejecuta el conjunto sobre las mismas versiones. Cada responsable explica errores y repruebas. Ostin coteja los resultados y redacta desde las evidencias.
5. **9 de diciembre.** Revisar legibilidad del PDF, abrir los enlaces con acceso de lectura y verificar que cada integrante tenga su archivo. Preparar la defensa con un ejemplo real por persona.

## Criterios de cierre por rúbrica

| Puntos | Material que debe poder abrir el docente |
|---:|---|
| 20 | PDF individual con las nueve secciones y los enlaces al repositorio. |
| 10 | Captura del árbol real de la suite y un recorrido desde un paso Gherkin hasta el Page Object que interactúa con la pantalla. |
| 20 | Las tres entradas exitosas del proceso principal con sus datos e importes y sus resultados individuales. |
| 30 | Las cuatro matrices de Insert/Update, su origen EP/BVA y una ejecución UI por fila, con comprobación posterior. |
| 6 | Una consulta y una baja exitosa por entidad. Las bajas son lógicas y el administrador puede ver el estado inactivo. |
| 14 | Defensa del diseño, demostración de un caso y explicación de qué evidencia permite distinguir un éxito de un fallo. |

El código de referencia y la evidencia EC3/EC4 siguen disponibles como antecedentes. La documentación de esta carpeta describe la nueva suite y su preparación. Registrar como ejecutado únicamente lo que aparezca en una corrida BDD de navegador de esta instancia.
