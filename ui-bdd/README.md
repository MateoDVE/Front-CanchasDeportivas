# Resultado conjunto del 7 de diciembre de 2026

La ejecución local en Chromium empezó a las 16:58 (Bolivia) y terminó en 2 min 3 s. Pasaron los 32 casos de Complejos de Marcelo y las 3 reservas de Mateo. Playwright registró cero fallos, omisiones y casos inestables. Ambas configuraciones pasaron la comprobación TypeScript.

El [registro por escenario](../docs/primera-instancia/05-registro-de-ejecucion.md) enlaza las capturas. El [resumen de la corrida](../docs/primera-instancia/evidencias-marcelo/corrida.json) contiene los resultados de los 35 casos y los datos observados de los 32 de Complejos.

Para reproducir la corrida en este equipo se usó la interfaz local IPv6 porque otro servicio respondía en el puerto 3000 por IPv4.

```powershell
$env:UI_BDD_PROBE_HOST = '[::1]'
$env:E2E_API_URL = 'http://[::1]:3000/api/v1'
npm.cmd run test:ui-bdd -- --max-failures=1
```

Para consultar los casos registrados conservando la evidencia de ejecución, usar `npm run test:ui-bdd:list` o `npm run test:ui:marcelo:list`.

## Registro histórico de la corrida individual del 6 de diciembre

Las cifras y los pendientes que siguen corresponden al registro individual previo a la verificación conjunta.

SportReserva — Pruebas UI BDD de complejos deportivos
Responsable: Marcelo
Entrega: Behavior Driven Development con pruebas UI Based y POM — primera instancia
Fecha de ejecución individual: 6 de diciembre de 2026, 19:08:12 (Bolivia)
Fecha de entrega del curso: 9 de diciembre de 2026
Resultado individual: 32/32 aprobados (100 %), Chromium, 5,2 minutos.
Actualización: integración de Marcelo-ui-bdd con main y corrección propuesta de sintaxis JSON en CI. La ejecución de 32 casos corresponde a la versión anterior a esta resolución; falta acreditar la ejecución posterior al merge.
1. Alcance y cumplimiento de la asignación
El bloque de Marcelo automatiza la administración de complejos deportivos desde la interfaz de SportReserva. Un administrador puede crear, editar, consultar y deshabilitar complejos. El objetivo es comprobar tanto las operaciones válidas como el rechazo de campos obligatorios vacíos, verificando el estado posterior del registro y del listado.
Operación	IDs	Diseñados	Aprobados
Insert — creación	CO-I-01 a CO-I-15	15	15
Update — edición	CO-U-01 a CO-U-15	15	15
Select — consulta	CO-S-01	1	1
Delete — baja lógica	CO-D-01	1	1
Total		32	32


El bloque representa 32 de los 62 casos diseñados por el equipo (51,61 %). No incluye los tres escenarios de reservas de Mateo ni los 27 de canchas de Robert. Los resultados corresponden a la corrida individual de Marcelo, no al reporte conjunto.
Requerimiento de 02-marcelo-complejos.md	Cumplimiento
Dos matrices Pairwise con IDs originales	Implementadas: 15 altas y 15 ediciones
Dos Happy Paths	Consulta y baja lógica aprobadas
Feature Gherkin en español	Implementado
Page Object Model y pasos TypeScript	Implementados; 13 definiciones reconocidas
Comprobación de datos originales y posteriores	Implementada mediante tarjetas, recarga y comprobación complementaria por API
Ejecución inicial y ampliación	Validación individual y corrida completa acreditadas
Registro individual por ID	Incluido en la sección 8
Capturas de alta válida, edición rechazada y baja	Generación implementada; revisar y archivar adjuntos HTML para entrega
Alta manual inicial	No consta evidencia independiente de esta actividad
Integración de archivos compartidos	Resolución combinada propuesta para package.json, ui-bdd/.gitignore y ui-bdd/tsconfig.json; publicación y validación pendientes de confirmar
Commit definitivo y corrida conjunta con Mateo	Pendiente de acreditación


2. Metodología y diseño de datos
Las pruebas son dinámicas de interfaz (UI Based), con enfoque de caja negra sobre el comportamiento funcional. BDD describe el comportamiento mediante Dado, Cuando y Entonces; Playwright ejecuta las acciones reales del navegador y POM separa los controles de pantalla de los escenarios. La API se usa como apoyo de preparación y comprobación de identidad, no para sustituir las operaciones CRUD que se evalúan desde la UI. No son las pruebas de integración directa de la API de EC4.

Se aplicaron particiones de equivalencia y valores límite: vacío (inválido), mínimo no vacío de un carácter, texto representativo y máximo permitido por el formulario. Se excluyen combinaciones con dos campos vacíos simultáneamente para identificar la causa de rechazo sin enmascararla con otro error.
Campo	Clases	Máximo
Nombre	vacío, N1, Central, N100	100
Ubicación	vacío, U1, AvSur, U255	255
Contacto	vacío, C1, Tel, C255	255


Código	Valor real
vacío	Cadena vacía ('')
N1 / U1 / C1	N / U / C
N100 / U255 / C255	N repetida 100 veces / U repetida 255 veces / C repetida 255 veces
Central	Complejo Central
AvSur	Av. del Sur 245
Tel	70000001


La matriz cubre 45/45 pares permitidos por operación: 15 pares para nombre–ubicación, 15 para nombre–contacto y 15 para ubicación–contacto. Las dos operaciones suman 90/90 pares contabilizados por separado. Es cobertura combinatoria del diseño, no cobertura de líneas de código ni prueba exhaustiva de todas las combinaciones. Los casos fuera del modelo, como longitudes superiores al máximo y varios campos inválidos simultáneamente, no están acreditados por esta corrida.
3. Arquitectura de la implementación
ui-bdd/
├── data/complejos.ts
├── features/complejos.feature
├── pages/complejos.page.ts
├── steps/complejos.steps.ts
├── support/
│   ├── auth.ts
│   ├── auth.setup.ts
│   └── complejos.ts
├── marcelo.fixtures.ts
├── playwright.config.ts         # configuración general del equipo
├── playwright.marcelo.config.ts
├── tsconfig.json
├── tsconfig.marcelo.json
├── .gitignore
├── .generated/                 # generado por la suite general
├── .features-gen-marcelo/        # generado
├── .auth/                       # temporal y privado
└── artifacts/marcelo/            # generado
    ├── html/
    ├── results/
    └── results.json
Archivo	Responsabilidad
features/complejos.feature	Dos esquemas de escenario con 15 ejemplos cada uno y dos escenarios Happy Path; etiquetas @complejos, @marcelo, @pairwise, @insert, @update, @select, @delete, @happy-path.
data/complejos.ts	Tipos, límites, mensajes esperados, diccionario de entradas, datos base únicos y normalización del listado.
pages/complejos.page.ts	Navegación, localizadores, formulario, acciones y aserciones visuales, lectura de tarjetas y capturas.
steps/complejos.steps.ts	13 definiciones que conectan Gherkin con POM y soporte.
support/complejos.ts	Preparación de registros, comprobaciones por ID, comparación del listado antes/después y evidencias JSON.
support/auth.ts	Login administrativo por UI, lectura de credenciales de entorno, validación HTTP 200, ruta /admin y token.
support/auth.setup.ts	Autenticación global, guardado de storageState y eliminación de la sesión temporal.
marcelo.fixtures.ts	Instancia personalizada de Playwright BDD, Page Object y estado independiente de cada escenario; reutilización de sesión.
playwright.marcelo.config.ts	Configuración individual, Chromium, un worker, sin reintentos de prueba, generación BDD, autenticación global y reportes.
playwright.config.ts	Configuración general incorporada desde main; compatibilidad con los fixtures de Marcelo pendiente de comprobar.
tsconfig*.json	Configuración común que extiende ../e2e/tsconfig.json, con opciones Node16 y configuración individual específica.
package.json (raíz)	Conserva scripts EC3, EC4, UI BDD general y nueve scripts individuales de Marcelo.
.gitignore	Excluye sesión privada, pruebas generadas y artefactos locales.


La configuración individual fue una decisión de implementación para no sobrescribir la configuración del equipo mientras se validaba el bloque. La integración con la configuración compartida de Mateo debe comprobarse antes de declarar la entrega conjunta completa.
4. Escenarios Gherkin
# language: es
@complejos @marcelo
Característica: Gestión de complejos deportivos

  @insert @pairwise
  Esquema del escenario: <id> Crear un complejo
    Dado un administrador en el listado de complejos de prueba
    Cuando registra un complejo con nombre "<nombre>", ubicación "<ubicacion>" y contacto "<contacto>"
    Entonces el alta de complejo queda "<resultado>" y se comprueba en el listado
    # 15 ejemplos CO-I de la sección 8

  @update @pairwise
  Esquema del escenario: <id> Editar un complejo
    Dado un administrador y un complejo activo con datos originales conocidos
    Cuando edita ese complejo con nombre "<nombre>", ubicación "<ubicacion>" y contacto "<contacto>"
    Entonces la edición del complejo queda "<resultado>" y se comprueba en el mismo registro
    # 15 ejemplos CO-U de la sección 8

  @select @happy-path
  Escenario: CO-S-01 Consultar un complejo
    Dado que existe un complejo de prueba con datos conocidos
    Cuando el administrador abre Complejos & Canchas y localiza la tarjeta del complejo
    Entonces su tarjeta muestra el nombre, la ubicación, el contacto y el estado ACTIVO preparados

  @delete @happy-path
  Escenario: CO-D-01 Dar de baja un complejo
    Dado que existe un complejo de prueba en estado activo
    Cuando el administrador pulsa Deshabilitar en la tarjeta del complejo
    Y confirma Cambiar estado del complejo una sola vez
    Entonces la misma tarjeta muestra INACTIVO después de recargar el listado
Extracto descriptivo: las tablas Ejemplos completas se mantienen en el feature ejecutable; no sustituirlo por este extracto.
5. Trazabilidad: pasos, acciones y aserciones
IDs	Acción POM / soporte	Aserción que decide el resultado
CO-I-01 a 15	abrirFormularioNuevo(), completarFormulario(), guardarFormulario()	verificarAltaGuardada() o verificarAltaRechazada(); mensaje, tarjeta y diferencia del conjunto de registros.
CO-U-01 a 15	prepararComplejo(), abrirFormularioEdicion(original), completarFormulario(), guardarFormulario()	verificarEdicionGuardada() o verificarEdicionRechazada(); mismo ID y tres campos nuevos u originales tras recargar.
CO-S-01	prepararComplejo(), recargarListado(), localizarTarjeta()	verificarConsulta() → verificarTarjeta(original, true); nombre, ubicación, contacto y ACTIVO.
CO-D-01	solicitarBaja(original), confirmarBaja() una vez	verificarBaja(); mensaje de éxito, tarjeta INACTIVO y mismo ID.


Los pasos Dado preparan el estado original; Cuando transforma los códigos de la matriz y opera el formulario; Entonces llama a las verificaciones y adjunta el resultado observado. El formulario valida maxlength, required y el valor efectivo de los tres inputs. Los botones Editar y Deshabilitar se localizan dentro de la tarjeta, evitando actuar sobre otra.
Ejemplo: CO-U-08 — edición rechazada
Entrada: Central | vacío | Tel. Se crea previamente un complejo exclusivo con marcador UUID, dirección base y contacto 70000009. Se escribe Complejo Central, se elimina la ubicación y se introduce 70000001. El mensaje esperado es Nombre, ubicación y contacto son requeridos.. Después se cancela el formulario, se recarga el listado y se comprueba que se conservan los tres valores originales y el mismo ID.

Extracto del método verificarEdicionRechazada() de support/complejos.ts (se omiten capturas para destacar las comprobaciones):
const original = this.requerirOriginal(state);
await this.complejos.verificarRechazo();
await this.complejos.cerrarFormulario();
await this.complejos.recargarListado();
await this.complejos.verificarTarjeta(original, true);
await this.verificarListado(state.before);
await this.verificarRegistrosSinCambios(state.beforeRecords);
const persisted = await this.buscarPorId(original.id);
expect(persisted).toMatchObject({ ...original });
El log de la ejecución inicial de CO-U-08 acredita HTTP 200 en login, HTTP 201 en la preparación, la edición por UI, el rechazo visible y la conservación posterior; terminó con 1 passed (13.9s).
Ejemplo: CO-I-06 — alta válida
Entrada: N1 | AvSur | C255. El formulario recibe N, Av. del Sur 245 y 255 letras C. Se comprueba el valor efectivo, el guardado, la tarjeta tras recargar y que exista exactamente un ID nuevo. No se añade un sufijo a los valores de frontera, porque cambiaría su longitud.
Ejemplo: CO-D-01 — baja lógica
Se prepara un registro ACTIVO, se pulsa Deshabilitar en su tarjeta y se confirma una sola vez. Después de recargar, la tarjeta y la consulta complementaria muestran el mismo ID en estado INACTIVO. No se exige una eliminación física.
6. Dificultades reales y soluciones
Incidencia	Solución aplicada durante el desarrollo
Errores de tipos Node y resolución de módulos	Configuración TypeScript específica, tipos Node y Node16.
BDD no reconocía la instancia personalizada de test	Inclusión explícita de fixtures y steps en la configuración; exportación común de Given, When y Then.
13 steps no reconocidos	Corrección de rutas y registro de definiciones; generación posterior de 32 casos.
Chrome no instalado (usuario utiliza Opera GX)	Chromium administrado por Playwright, sin depender del canal Chrome.
ERR_CONNECTION_REFUSED en frontend/API	Levantar Angular y NestJS simultáneamente y verificar puertos.
Backend no iniciaba: JWT_SECRET ausente	Configurar una clave local aleatoria, sin versionar secretos.
Listado inicialmente vacío	Cambiar la comprobación del contenedor de toBeVisible() a toBeAttached(), conservando botón visible y recuento de tarjetas.
HTTP 429: demasiados intentos de login	Autenticación global y reutilización de storageState; no se modifica el límite de seguridad.
Conflictos de merge entre Marcelo-ui-bdd y main	Resolución combinada de scripts, exclusiones y opciones TypeScript, sin eliminar la infraestructura del equipo.
GitHub Actions: EJSONPARSE en npm ci	Corrección propuesta: coma entre propiedades de scripts y reconstrucción del JSON completo. Falta confirmar el resultado de CI.


La optimización de autenticación reduce de 32 solicitudes iniciales de login a una normalmente por corrida (96,875 % de reducción teórica, sin reintentos). Cada escenario conserva su propio contexto de navegador. Los tokens y perfiles se guardan temporalmente y se eliminan al finalizar. La corrida final aprobada es consistente con la resolución del bloqueo, aunque el PDF no muestra el número exacto de solicitudes de login ni permite verificar por sí solo la versión final de los archivos.
7. Entorno y reproducción en Windows
Frontend Angular (http://localhost:4200), backend NestJS (http://localhost:3000/api/v1), Chromium, PowerShell, Playwright y playwright-bdd. Se trabajó con repositorios In-Memory y cuenta administrativa de demostración. Los archivos del backend y frontend deben conservar sus configuraciones locales correctas; no usar bases de datos de producción.

En terminal 1 (backend):
cd C:\Users\Asus\Documents\Back-CanchasDeportivas
npm.cmd run start:dev
Configurar previamente .env del backend con JWT_SECRET aleatorio, JWT_EXPIRATION=1h, PORT=3000 y configuración In-Memory. No copiar claves reales al repositorio. Confirmar en consola que el modo In-Memory está activo.

En terminal 2 (frontend):
cd C:\Users\Asus\Documents\Front-CanchasDeportivas
npm.cmd start
En terminal 3 (pruebas), desde la raíz del frontend:
npx.cmd playwright install chromium
Remove-Item Env:DEBUG -ErrorAction SilentlyContinue
npx.cmd tsc -p ui-bdd/tsconfig.marcelo.json
npx.cmd bddgen -c ui-bdd/playwright.marcelo.config.ts
npx.cmd playwright test -c ui-bdd/playwright.marcelo.config.ts --list
npx.cmd playwright test -c ui-bdd/playwright.marcelo.config.ts
npx.cmd playwright show-report ui-bdd/artifacts/marcelo/html
Para observar un caso: npx.cmd playwright test -c ui-bdd/playwright.marcelo.config.ts --grep CO-U-08 --headed.

Para filtrar varios IDs en Windows sin problemas de la barra vertical con npx.cmd:
node .\node_modules\@playwright\test\cli.js test -c ui-bdd/playwright.marcelo.config.ts --grep 'CO-I-06|CO-U-06|CO-S-01|CO-D-01' --headed
El .env.e2e local debe definir E2E_BASE_URL, E2E_API_URL, E2E_RUN, EC4_ADMIN_EMAIL y EC4_ADMIN_PASSWORD según el entorno. No versionar credenciales ni el archivo de sesión. Reiniciar el backend In-Memory antes de una corrida limpia, sin interrumpir una corrida de otro integrante.
Scripts npm después de la resolución de conflictos
Desde la raíz del frontend, con las dependencias instaladas:
Comando PowerShell	Finalidad
npm.cmd run test:ui:marcelo:generate	Generar los escenarios individuales
npm.cmd run test:ui:marcelo:typecheck	Comprobar tipos del bloque de Marcelo
npm.cmd run test:ui:marcelo:list	Generar y listar los 32 casos
npm.cmd run test:ui:marcelo	Generar y ejecutar la suite individual
npm.cmd run test:ui:marcelo:insert	Ejecutar las 15 altas
npm.cmd run test:ui:marcelo:update	Ejecutar las 15 ediciones
npm.cmd run test:ui:marcelo:select	Ejecutar la consulta
npm.cmd run test:ui:marcelo:delete	Ejecutar la baja lógica
npm.cmd run test:ui:marcelo:report	Abrir el reporte individual
npm.cmd run test:ui-bdd	Generar y ejecutar la suite general
npm.cmd run test:ui-bdd:typecheck	Comprobar tipos de la suite general
npm.cmd run test:ui-bdd:report	Abrir el reporte general


Los scripts individuales utilizan ui-bdd/playwright.marcelo.config.ts; los generales utilizan ui-bdd/playwright.config.ts. Los reportes se mantienen en rutas distintas: ui-bdd/artifacts/marcelo/html y ui-bdd/artifacts/html.
8. Registro de ejecución y matrices completas
Corrida M-20261206-190812 (identificador documental asignado aquí): 6/12/2026, 19:08:12; Chromium; 32 aprobadas, 0 fallidas, 0 inestables y 0 omitidas; duración total 5,2 minutos. Fuente: Playwright Test Report(4).pdf, página 1. El comando de suite descrito arriba permite reproducirla; el PDF no distingue si se usó --headed. Commits exactos pendientes de consignar.

Las columnas de observado resumen el comportamiento acreditado por la aprobación de las aserciones correspondientes; no son transcripciones independientes de cada captura. Cada ID tiene una entrada identificable en el reporte. Las capturas y JSON del HTML deben conservarse como evidencia detallada.
Creación — 15 casos
ID	Nombre	Ubicación	Contacto	Esperado	Observado	Estado	Tiempo	Evidencia
CO-I-01	vacío	U1	C1	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	8.6 s	Reporte final, CO-I-01
CO-I-02	vacío	AvSur	Tel	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	7.0 s	Reporte final, CO-I-02
CO-I-03	vacío	U255	C255	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	6.4 s	Reporte final, CO-I-03
CO-I-04	N1	vacío	C1	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	8.8 s	Reporte final, CO-I-04
CO-I-05	N1	U1	vacío	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	10.1 s	Reporte final, CO-I-05
CO-I-06	N1	AvSur	C255	Guardado	Alta visible con los tres datos; un ID nuevo	Aprobado	11.7 s	Reporte final, CO-I-06
CO-I-07	N1	U255	Tel	Guardado	Alta visible con los tres datos; un ID nuevo	Aprobado	11.8 s	Reporte final, CO-I-07
CO-I-08	Central	vacío	Tel	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	9.3 s	Reporte final, CO-I-08
CO-I-09	Central	U1	C255	Guardado	Alta visible con los tres datos; un ID nuevo	Aprobado	8.1 s	Reporte final, CO-I-09
CO-I-10	Central	AvSur	vacío	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	10.8 s	Reporte final, CO-I-10
CO-I-11	Central	U255	C1	Guardado	Alta visible con los tres datos; un ID nuevo	Aprobado	6.5 s	Reporte final, CO-I-11
CO-I-12	N100	vacío	C255	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	8.1 s	Reporte final, CO-I-12
CO-I-13	N100	U1	Tel	Guardado	Alta visible con los tres datos; un ID nuevo	Aprobado	6.5 s	Reporte final, CO-I-13
CO-I-14	N100	AvSur	C1	Guardado	Alta visible con los tres datos; un ID nuevo	Aprobado	6.3 s	Reporte final, CO-I-14
CO-I-15	N100	U255	vacío	Rechazado	Rechazo visible por campo obligatorio; sin alta nueva	Aprobado	8.0 s	Reporte final, CO-I-15


Edición — 15 casos
ID	Nombre	Ubicación	Contacto	Esperado	Observado	Estado	Tiempo	Evidencia
CO-U-01	vacío	U1	C1	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	10.2 s	Reporte final, CO-U-01
CO-U-02	vacío	AvSur	Tel	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	10.5 s	Reporte final, CO-U-02
CO-U-03	vacío	U255	C255	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	11.6 s	Reporte final, CO-U-03
CO-U-04	N1	vacío	C1	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	12.1 s	Reporte final, CO-U-04
CO-U-05	N1	U1	vacío	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	10.9 s	Reporte final, CO-U-05
CO-U-06	N1	AvSur	C255	Guardado	Mismo ID con los tres datos actualizados	Aprobado	8.4 s	Reporte final, CO-U-06
CO-U-07	N1	U255	Tel	Guardado	Mismo ID con los tres datos actualizados	Aprobado	10.3 s	Reporte final, CO-U-07
CO-U-08	Central	vacío	Tel	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	10.6 s	Reporte final, CO-U-08
CO-U-09	Central	U1	C255	Guardado	Mismo ID con los tres datos actualizados	Aprobado	8.4 s	Reporte final, CO-U-09
CO-U-10	Central	AvSur	vacío	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	13.0 s	Reporte final, CO-U-10
CO-U-11	Central	U255	C1	Guardado	Mismo ID con los tres datos actualizados	Aprobado	8.4 s	Reporte final, CO-U-11
CO-U-12	N100	vacío	C255	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	12.7 s	Reporte final, CO-U-12
CO-U-13	N100	U1	Tel	Guardado	Mismo ID con los tres datos actualizados	Aprobado	9.5 s	Reporte final, CO-U-13
CO-U-14	N100	AvSur	C1	Guardado	Mismo ID con los tres datos actualizados	Aprobado	10.0 s	Reporte final, CO-U-14
CO-U-15	N100	U255	vacío	Rechazado	Rechazo visible por campo obligatorio; mismo ID y datos originales	Aprobado	11.0 s	Reporte final, CO-U-15


Consulta y baja lógica
ID	Esperado	Observado	Estado	Tiempo	Evidencia
CO-S-01	Tarjeta con los tres datos y ACTIVO	Aserciones de tarjeta y estado satisfechas	Aprobado	8.7 s	Reporte final, CO-S-01
CO-D-01	Mismo registro INACTIVO tras confirmar una vez	Aserciones de estado INACTIVO e identidad satisfechas	Aprobado	10.2 s	Reporte final, CO-D-01


Resumen por tipo de resultado esperado
- 18 escenarios negativos: 9 altas y 9 ediciones rechazadas correctamente.
- 14 escenarios positivos: 6 altas, 6 ediciones, 1 consulta y 1 baja lógica.
- 32 escenarios aprobados: un rechazo esperado cuenta como éxito de la prueba, no como fallo.
Historial de ejecución
Intento	Resultado	Evidencia
CO-U-08, intentos iniciales	Bloqueos por navegador, frontend, autenticación y carga del listado	Salidas de PowerShell del desarrollo; conservar reportes originales disponibles
CO-U-08, reprueba individual	1 aprobado, 13.9 s de duración total	Pasted text(20261206-213419).txt (sanitizar antes de compartir)
Validación inicial de cuatro operaciones, 6/12/2026 18:26:40	CO-I-06, CO-U-06, CO-S-01 y CO-D-01: 4/4, 38 s	Playwright Test Report(3).pdf
Corrida completa anterior	Bloqueos por límite de login HTTP 429	Reporte anterior, si se archivó; cantidad de afectados no acreditada aquí
Corrida final individual, 6/12/2026 19:08:12	32/32, 5.2 min	Playwright Test Report(4).pdf
Integración posterior: workflows verificar y escenarios-ec4	Fallaron en npm ci por EJSONPARSE; no llegaron a ejecutar las pruebas	Logs de GitHub Actions compartidos; 7/12/2026 00:06–00:07 UTC (6/12, 20:06–20:07 Bolivia)
Revalidación tras corrección JSON	Pendiente de acreditar	Nuevo reporte CI y corrida posterior al merge


9. Evidencias y entrega a Ostin y Mateo
Archivar el reporte HTML completo y results.json, además de las capturas y adjuntos de cada ID. No compartir tokens JWT, credenciales, archivos .auth ni trazas sin revisar.
Evidencia solicitada	Caso	Adjuntos previstos en el código
Alta válida con valores límite	CO-I-06	datos-entrada, formulario-alta, complejo-creado, alta-persistida
Edición rechazada con conservación	CO-U-08	complejo-antes-de-editar, formulario-edicion, rechazo-edicion, complejo-original-conservado, datos-originales-conservados
Baja lógica	CO-D-01	complejo-activo-antes-de-baja, dialogo-confirmacion-baja, complejo-inactivo, baja-logica-persistida
Cada uno de los 32 IDs	Todos	Entrada del reporte, resultado-observado y adjuntos según operación


El PDF general confirma los 32 resultados, pero no contiene las capturas ni los JSON individuales. Revisarlos en el reporte HTML y entregar sus referencias a Ostin. El documento cubre el bloque de Marcelo del registro de ejecución; no altera las filas de Mateo y Robert.

Repositorios:
- Frontend: https://github.com/MateoDVE/Front-CanchasDeportivas
- Backend: https://github.com/MateoDVE/Back-CanchasDeportivas
- Commit frontend evaluado: pendiente de registrar.
- Commit backend evaluado: pendiente de registrar.
- Enlace al commit de Marcelo: pendiente de publicar/confirmar.
- Reporte de corrida conjunta de Mateo: pendiente de recibir.
Para obtener los hashes desde cada repositorio:
git rev-parse HEAD
git status --short
git branch --show-current
Si hay archivos sin commit, dejar constancia de ello: un hash HEAD por sí solo no identifica modificaciones locales. Confirmar el estado del código antes de generar la corrida definitiva que se vinculará al commit. A Mateo se le entregan los 32 IDs, el código integrado y el resultado individual para contrastarlo con los 62 casos del equipo.
10. Integración con main y corrección de integración continua
10.1 Resolución de conflictos
Durante la integración de Marcelo-ui-bdd con main se identificaron conflictos en tres archivos. La decisión fue preservar los aportes de ambas ramas, no aceptar una rama completa en detrimento de la otra. Las siguientes son las resoluciones entregadas para aplicar; no se dispone de una copia del commit resultante para verificar su publicación.
Archivo	Resolución
package.json	Conservar los nueve scripts individuales de Marcelo y los tres generales de main, además de los scripts previos EC3/EC4. No modificar las versiones de dependencias del archivo compartido.
ui-bdd/.gitignore	Excluir .auth/, /.generated/, /.features-gen-marcelo/, /.features-gen/, /artifacts/, /test-results/ y /playwright-report/.
ui-bdd/tsconfig.json	Mantener extends: ../e2e/tsconfig.json, incluir **/*.ts, utilizar ES2022 y resolución Node16, tipos Node, modo estricto y exclusiones de ambas suites.


La configuración individual tsconfig.marcelo.json conserva su lista específica de fuentes. La compatibilidad de la configuración TypeScript común con todos los integrantes debe comprobarse con el typecheck general.
10.2 Error detectado en GitHub Actions
Los workflows verificar y escenarios-ec4 fallaron durante npm ci, con código de salida 1. El error fue EJSONPARSE, posición 3358, línea 47 columna 5. El fragmento del log identifica la ausencia de una coma después del script del reporte de Marcelo.

Fragmento correcto (dentro de scripts):
"test:ui:marcelo:report": "playwright show-report ui-bdd/artifacts/marcelo/html",
"test:ui-bdd": "bddgen -c ui-bdd/playwright.config.ts && playwright test -c ui-bdd/playwright.config.ts",
"test:ui-bdd:typecheck": "tsc -p ui-bdd/tsconfig.json",
"test:ui-bdd:report": "playwright show-report ui-bdd/artifacts/html"
La solución entregada fue un package.json completo con separadores JSON válidos, sin marcadores de conflicto y sin eliminar scripts. Se mantuvieron, entre otras, las versiones declaradas @playwright/test: ^1.65.1, playwright-bdd: 9.2.1, typescript: ~5.9.2 y karma-coverage: ~2.0.3 del archivo más reciente compartido.

Este fallo es de configuración de instalación, no una regresión funcional demostrada en EC4 o en los complejos. No se afirma que CI ya esté en verde.
10.3 Verificaciones antes de publicar
node -e "JSON.parse(require('fs').readFileSync('package.json', 'utf8')); console.log('JSON valido')"
npm.cmd ci
npm.cmd run test:ui:marcelo:typecheck
npm.cmd run test:ui-bdd:typecheck
npm.cmd run test:ec4:typecheck
npm.cmd run test:ui:marcelo:list
npx.cmd bddgen -c ui-bdd/playwright.config.ts
npx.cmd playwright test -c ui-bdd/playwright.config.ts --list
git diff --name-only --diff-filter=U
git diff --check
git status
Se esperan 32 casos en la configuración individual y 62 en la general cuando estén registrados todos los bloques (Mateo: 3; Marcelo: 32; Robert: 27). La lista general no acredita ejecución funcional. Revisar que la configuración compartida reconozca los fixtures personalizados, evite instancias incompatibles y reutilice la sesión sin provocar HTTP 429. Ejecutar la suite individual nuevamente y coordinar la corrida conjunta con Mateo.

Si el merge sigue abierto, resolver y preparar los tres archivos antes de finalizarlo. Si ya está cerrado y solo resta la corrección JSON, realizar un commit específico:
git branch --show-current
git add package.json
git diff --cached --check
git commit -m "fix: corregir sintaxis JSON tras merge de UI BDD"
git push origin Marcelo-ui-bdd
El último comando supone que la rama actual es Marcelo-ui-bdd; comprobarlo primero. No versionar .env, .env.e2e con credenciales, tokens o sesiones. Confirmar en GitHub Actions que ambos workflows completan sus etapas posteriores a npm ci.
10.4 Estado de entrega actualizado
Elemento	Estado
32 casos individuales y cobertura Pairwise	Acreditados por la corrida del 6/12/2026
Resolución de tres conflictos	Propuesta completa entregada; commit resultante no verificado
Corrección JSON	Archivo completo entregado; pendiente acreditar aplicación y CI
Typecheck posterior al merge	Pendiente de evidencia
Nueva corrida individual posterior al merge	Pendiente de evidencia
Corrida conjunta de 62 casos	Pendiente de evidencia
Capturas y enlaces de commits para Ostin	Pendientes de confirmar


11. Conclusiones y defensa
La implementación individual verificó satisfactoriamente las cuatro operaciones sobre complejos deportivos. Los escenarios negativos comprobaron que los campos obligatorios vacíos impiden cambios no válidos; los positivos comprobaron el guardado, la consulta y la baja lógica. La combinación de Gherkin, POM, Playwright y comprobaciones del estado posterior hace que la ejecución sea reproducible y trazable por ID.

¿Por qué Pairwise? Para cubrir todos los pares permitidos de niveles entre campos con 15 ejemplos por operación, sin probar todas las combinaciones posibles.

¿Por qué no basta con el mensaje de error? Porque una interfaz puede mostrar un aviso y aun así modificar el registro. Se comprueba también el listado posterior y la identidad mediante API.

¿Por qué se reutiliza la sesión? El login no es el objeto principal de estos escenarios. Autenticar una vez mantiene el control de seguridad activo y evita exceder el límite de intentos.

¿Qué significa Delete? Es una baja lógica: el registro conserva su ID y pasa de ACTIVO a INACTIVO.

Limitaciones: el entorno In-Memory permite verificar la conservación de datos después de recargar la página mientras el servidor sigue activo, no la persistencia duradera en Supabase/PostgreSQL. Los datos del backend se acumulan durante la corrida y se reinician entre corridas; no consta limpieza física por escenario. La configuración global final no fue aportada como archivo para inspección independiente; su descripción se basa en los cambios acordados y el reporte de éxito. Los resultados finales acreditan Chromium, no una matriz multinavegador ni una ejecución conjunta. La corrección de integración es posterior al reporte de 32/32: no debe atribuirse ese resultado a un commit posterior sin una nueva corrida.
Fuentes de trabajo
- 02-marcelo-complejos.md: asignación, acciones y entregables.
- 04-matrices-pairwise.md: diccionario, restricciones y 30 filas.
- 05-registro-de-ejecucion.md: formato de seguimiento por ID.
- 06-ostin-guia-del-informe.md: requisitos de trazabilidad y anexos.
- Archivos TypeScript y HTML revisados durante el desarrollo.
- Playwright Test Report(3).pdf y Playwright Test Report(4).pdf: resultados individuales.
- Conflictos de merge y package.json compartidos en la conversación: base de las resoluciones de integración.
- Logs de GitHub Actions de verificar y escenarios-ec4: evidencia del bloqueo EJSONPARSE.