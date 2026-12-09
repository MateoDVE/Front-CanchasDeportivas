# Guía de estudio y defensa · Primera instancia de SportReserva

Gestión de Calidad de Sistemas · BDD con pruebas de interfaz y Page Object Model · Entrega del 9 de diciembre de 2026.

**Para la demostración en PowerShell**, ve a la [sección 5](#comandos). Para medir líneas y ramas, ve a la [sección 6](#cobertura). Las primeras cuatro secciones sirven para explicar el trabajo antes de abrir la terminal.

## 1. Qué hicimos y cómo explicarlo

**Respuesta de apertura de 30 segundos.** «Probamos SportReserva desde las pantallas que usan el cliente, secretaría y administración. Escribimos los comportamientos en Gherkin y conectamos cada paso con TypeScript y Playwright. Organizamos las acciones de cada pantalla en Page Objects. Para reservas elegimos tres recorridos válidos de distinta duración. Para Complejos y Canchas combinamos datos válidos e inválidos con Pairwise en altas y ediciones. En las consultas y bajas comprobamos el recorrido válido. Puedo mostrar uno de esos escenarios, el código que lo ejecuta y su resultado».

| Concepto | Cómo lo explico con nuestro sistema |
|---|---|
| BDD y Gherkin | Acordamos el comportamiento con ejemplos. Gherkin lo expresa con Dado, Cuando y Entonces. |
| Esquema del escenario | Escribimos una secuencia común y cambiamos los valores en la tabla de ejemplos. Cada fila genera una prueba identificable. |
| Step Definition | Una función TypeScript conecta la frase de Gherkin con la acción o comprobación. |
| Page Object Model (POM) | Cada objeto conoce los controles de su pantalla. Si cambia «Guardar Precio», puedo localizar el selector en el objeto de Canchas. |
| Fixture | Prepara las sesiones y los datos que necesita el escenario, por ejemplo una cancha activa con una tarifa conocida. |
| Aserción | Compara lo observado con lo esperado. En CA-U-05 comprobamos que la tarifa sigue en 150 Bs/h después del rechazo y la recarga. |
| Partición de equivalencias y valor límite | Agrupamos entradas con comportamiento semejante y elegimos valores cerca de una frontera. Para una tarifa entera mínima de 1 Bs usamos 0, 1 y 2. |
| Pairwise | Elegimos filas que, juntas, cubren cada par permitido de valores de dos factores. Un ejemplo puede cubrir varios pares. |

**Arquitectura de la prueba.** Playwright abre Chromium y opera Angular. Angular llama a la API de NestJS, que ejecuta las reglas del sistema con repositorios en memoria en esta configuración. Algunas fixtures preparan datos por API. El usuario de prueba realiza la acción evaluada en la interfaz y el escenario verifica su efecto. [Configuración común](../../ui-bdd/playwright.config.ts) · [Fixtures](../../ui-bdd/fixtures.ts)

## 2. Las dos tablas seleccionadas

| Entidad | Datos que intervienen | Qué debe verse en la interfaz |
|---|---|---|
| Complejos | Nombre, ubicación y contacto. La matriz incluye vacío, un carácter, texto representativo y los máximos modelados de 100 para nombre y 255 para ubicación y contacto. | Al crear o editar con datos válidos, el registro muestra los valores guardados. Un campo obligatorio vacío provoca rechazo. La consulta identifica el complejo y la baja permite comprobar su estado. |
| Canchas | Complejo asociado, nombre, deporte, tarifa y portada opcional. En el ajuste de precio se controla la tarifa anterior y se introduce la nueva. | El alta aparece en la tabla con los datos esperados. La edición conserva o actualiza la tarifa según la entrada. En la baja lógica la misma cancha pasa de ACTIVA a INACTIVA tras recargar. |

**¿Por qué estas tablas?** Un complejo puede tener varias canchas y el cliente reserva una cancha concreta. Esta relación explica por qué el alta de una cancha empieza seleccionando un complejo. [Matriz de entradas y resultados](04-matrices-pairwise.md)

## 3. Los 62 escenarios y cómo reconocerlos

| Operación | Complejos · Marcelo | Canchas · Robert | Diseño |
|---|---|---|---|
| Alta | CO-I-01 a CO-I-15 | CA-I-01 a CA-I-17 | Pairwise con entradas válidas e inválidas |
| Edición | CO-U-01 a CO-U-15 | CA-U-01 a CA-U-08 | Pairwise sobre los controles de la operación |
| Consulta | CO-S-01 | CA-S-01 | Happy Path sobre un registro conocido |
| Baja lógica | CO-D-01 | CA-D-01 | Happy Path con comprobación posterior |
| Total CRUD | 32 | 27 | 59 casos |

Los tres casos de Mateo, PR-H-01 a PR-H-03, completan los 62. Para consultar la entrada y el resultado de un ID concreto, abre el feature o la fila correspondiente del [registro por escenario](05-registro-de-ejecucion.md).

### Del Gherkin al código con CA-U-05

Estos son los pasos del esquema y la fila que Playwright convierte en CA-U-05.

```gherkin
Esquema del escenario: <id> Ajustar la tarifa de una cancha
  Dado un administrador y una cancha activa con tarifa de <anterior> Bs por hora
  Cuando intenta ajustar el precio a <nueva> Bs por hora
  Entonces el ajuste queda "<resultado>" y se comprueba la tarifa de la misma cancha

  Ejemplos:
    | id      | anterior | nueva | resultado |
    | CA-U-05 | 150      | 0     | rechazado |
```

1. **Dado.** La fixture aporta la sesión administrativa. El paso prepara una cancha activa y verifica la tarifa de 150 en su fila.
2. **Cuando.** El Page Object abre «Ajustar Precio», escribe 0 y pulsa «Guardar Precio».
3. **Entonces.** El código comprueba el aviso, cierra el diálogo, recarga y verifica la tarifa original en la fila. También consulta por ID y compara el valor persistido. La aserción complementaria es `expect(persistida.pricePerHour, 'La tarifa anterior debe conservarse').toBe(original.pricePerHour);`. [Feature](../../ui-bdd/features/canchas.feature) · [Steps](../../ui-bdd/steps/canchas.steps.ts) · [Page Object](../../ui-bdd/pages/canchas.page.ts) · [Verificación posterior](../../ui-bdd/support/canchas.ts)

## 4. Proceso principal de Mateo · reserva, pago y anulación

| ID | Horario | Total a 100 Bs/h | Anticipo del 25 % | Saldo que cobra secretaría |
|---|---|---:|---:|---:|
| PR-H-01 | 09:00–09:30 | 50 Bs | 12,50 Bs | 37,50 Bs |
| PR-H-02 | 10:00–11:00 | 100 Bs | 25 Bs | 75 Bs |
| PR-H-03 | 14:00–15:30 | 150 Bs | 37,50 Bs | 112,50 Bs |

**Cómo narrar PR-H-02.** «El cliente elige una hora y ve el bloqueo por 100 Bs. Envía el comprobante del anticipo y su reserva aparece en validación. Secretaría aprueba el comprobante. El cliente ve la reserva confirmada con 25 Bs de anticipo y 75 Bs pendientes. Secretaría cobra los 75 Bs en efectivo y verificamos saldo cero. Finalmente registra la anulación solicitada y el cliente ve la misma reserva cancelada en su historial». La anulación es el resultado previsto de este recorrido válido. [Gherkin del proceso](../../ui-bdd/features/reserva.feature) · [Implementación de los pasos](../../ui-bdd/steps/reserva.steps.ts)

### Resultados de referencia del equipo · 8 de diciembre de 2026

Versiones locales comprobadas: frontend `adb37f9` y backend `3e78d94`.

| Medición | Pruebas aprobadas / ejecutadas | Líneas | Ramas |
|---|---:|---:|---:|
| UI general con Playwright | 60/62 | — | — |
| UI individual PR-H-01, repetida después de la general | 1/1 | — | — |
| Frontend con Karma | 413/413 | 93,75 % | 78,51 % |
| Backend con Jest | 417/417 | 90,91 % | 80,42 % |
| Archivo de creación de reserva temporal con su suite Jest | 14/14 | 100 % | 100 % |

En la corrida general se ejecutó el 100 % del plan y aprobó el 96,77 %. Pasaron los 32 casos de Complejos, los 27 de Canchas y PR-H-02. PR-H-01 y PR-H-03 agotaron el tiempo al navegar por el tablero de secretaría, durante la anulación y el cobro respectivamente. PR-H-01 aprobó en su repetición individual. Para contestar durante la defensa, usa siempre los datos de la corrida que estés mostrando.

<a id="comandos"></a>

## 5. Demostración en vivo con PowerShell

### Preparar el equipo

Empieza en el frontend. Los dos repositorios deben estar uno al lado del otro. El proyecto usa Node.js 22.

```powershell
Set-Location 'C:\Users\Mateo\Documents\Mateo Tareas\Calidad\FrontCanchasDeportivas'
node --version
npm.cmd --version
git rev-parse --short HEAD
git -C ../back-canchas-deportivas rev-parse --short HEAD
```

En una instalación nueva, instala las dependencias de ambos proyectos, compila NestJS e instala Chromium. Vuelve a compilar cuando cambie el backend.

```powershell
npm.cmd ci --prefix ../back-canchas-deportivas
npm.cmd ci
npm.cmd run build --prefix ../back-canchas-deportivas
npx.cmd playwright install chromium
```

La configuración común inicia NestJS en el puerto 3000 con datos en memoria y Angular en el 4216. Deja ambos puertos disponibles. En el equipo de Mateo se usan estas variables en la misma ventana de PowerShell para que la comprobación de disponibilidad alcance los servidores por IPv6.

```powershell
$env:UI_BDD_PROBE_HOST = '[::1]'
$env:E2E_API_URL = 'http://[::1]:3000/api/v1'
```

Comprueba el tipado de las pruebas y lista los escenarios antes de la demostración. El listado esperado contiene 62 pruebas en tres archivos. Puedes usar este listado para escoger cualquier ID.

```powershell
npm.cmd run test:ui-bdd:typecheck
npm.cmd run test:ui-bdd:list
```

### Mostrar el código y ejecutar un caso individual

**Ejemplo de Mateo.** En `PR-H-01` el cliente reserva de 09:00 a 09:30 por 50 Bs. Envía el comprobante de 12,50 Bs, secretaría lo aprueba, cobra los 37,50 Bs restantes y registra la anulación. El cliente comprueba que esa misma reserva figura cancelada. Para explicarlo, sigue este orden.

| Qué mostrar | Dónde encontrarlo | Qué explicar |
|---|---|---|
| Escenario y datos | [reserva.feature](../../ui-bdd/features/reserva.feature) | El esquema define el comportamiento. La fila de ejemplos contiene el horario y los importes de PR-H-01. |
| Implementación de los pasos | [reserva.steps.ts](../../ui-bdd/steps/reserva.steps.ts) | Localiza el texto de un `Cuando` o `Entonces` y sigue el método que invoca. |
| Acciones y aserciones en pantalla | [Cancha](../../ui-bdd/pages/cancha-detalle.page.ts), [pago](../../ui-bdd/pages/pago.page.ts), [secretaría](../../ui-bdd/pages/secretaria.page.ts), [mis reservas](../../ui-bdd/pages/mis-reservas.page.ts) | El Page Object encapsula controles, acciones y comprobaciones. Muestra la aserción sobre el saldo o el estado final. |
| Roles y precondiciones | [fixtures.ts](../../ui-bdd/fixtures.ts) | Explica cómo dispone la prueba de sesiones de cliente, secretaría y administración. |
| Regla del sistema | Backend, carpeta `src/modules/reservations/application/use-cases` | Muestra la implementación que crea la reserva temporal o la que la cancela. |
| Código de los CRUD | [Feature de Complejos](../../ui-bdd/features/complejos.feature), [steps](../../ui-bdd/steps/complejos.steps.ts), [Page Object](../../ui-bdd/pages/complejos.page.ts) · [Feature de Canchas](../../ui-bdd/features/canchas.feature), [steps](../../ui-bdd/steps/canchas.steps.ts), [Page Object](../../ui-bdd/pages/canchas.page.ts) | En cada CRUD sigue un ID desde la fila de ejemplos hasta la verificación del registro tras recargar. |

Para mostrar en terminal los datos, las aserciones del cliente y el código de anulación:

```powershell
Select-String -Path ui-bdd/features/reserva.feature -Pattern 'PR-H-01'
Get-Content ui-bdd/steps/reserva.steps.ts
Select-String -Path ui-bdd/pages/mis-reservas.page.ts -Pattern 'expect' -Context 1,1
Get-Content ../back-canchas-deportivas/src/modules/reservations/application/use-cases/cancel-reservation.use-case.ts
```

**Reservas · un solo caso con Chromium visible.** El reporte debe mostrar una prueba ejecutada.

```powershell
npm.cmd run test:ui-bdd -- --grep PR-H-01 --headed
```

**Complejos · una sola alta.**

```powershell
npm.cmd run test:ui-bdd -- --grep CO-I-01
```

**Canchas · un solo ajuste rechazado.** En CA-U-05 la tarifa previa es 150 Bs/h. Al intentar guardar 0 se muestra el aviso y se comprueba que la misma cancha conserva los 150 Bs/h después de recargar.

```powershell
npm.cmd run test:ui-bdd -- --grep CA-U-05
```

**Depurar un caso paso a paso.** Avanza con el botón de paso del Inspector de Playwright o continúa con Resume.

```powershell
npm.cmd run test:ui-bdd -- --grep PR-H-01 --debug
```

### Ejecutar un bloque o toda la suite

| Alcance | Comando | Casos esperados |
|---|---|---:|
| Proceso principal · Mateo | `npm.cmd run test:ui-bdd -- --grep '@mateo'` | 3 |
| Complejos · Marcelo | `npm.cmd run test:ui-bdd -- --grep '@complejos'` | 32 |
| Canchas · Robert | `npm.cmd run test:ui-bdd -- --grep '@canchas'` | 27 |

Para filtrar por operación, reemplaza el ID del comando individual por un prefijo como `CO-I-`, `CO-U-`, `CA-I-` o `CA-U-`. Para consulta y baja usa el ID exacto `CO-S-01`, `CO-D-01`, `CA-S-01` o `CA-D-01`.

**Corrida general del entregable.** Ejecuta los tres archivos Gherkin con la configuración común. El script genera los tests de Playwright a partir de los features y luego los ejecuta.

```powershell
npm.cmd run test:ui-bdd
```

### Consultar resultados y conservar la evidencia

Abre el HTML inmediatamente después de la corrida que quieres explicar. Busca un ID, abre el caso y muestra sus pasos, duración y adjuntos. Usa Ctrl+C para cerrar el servidor del reporte.

```powershell
npm.cmd run test:ui-bdd:report
```

Lee el resumen de la **última ejecución** desde PowerShell. En esta suite se esperan casos aprobados y la configuración común usa cero reintentos. Un rechazo funcional previsto, como intentar guardar una tarifa de cero, cuenta como prueba aprobada cuando se verifican el mensaje y el estado posterior.

```powershell
$s = (Get-Content ui-bdd/artifacts/resultados.json -Raw | ConvertFrom-Json).stats
$s | Select-Object expected, unexpected, skipped, flaky, duration
$ejecutados = $s.expected + $s.unexpected + $s.flaky
"Escenarios ejecutados del plan: $ejecutados/62"
if ($ejecutados -gt 0) { "Aprobados de los ejecutados: $($s.expected)/$ejecutados" }
```

Una corrida individual actualiza el reporte de trabajo. Si quieres conservar el general antes de otra demostración, copia el HTML completo con sus adjuntos y el JSON a una carpeta nueva.

```powershell
$destino = Join-Path 'tmp' ('defensa-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $destino | Out-Null
Copy-Item ui-bdd/artifacts/html -Destination $destino -Recurse
Copy-Item ui-bdd/artifacts/resultados.json -Destination $destino
```

**Cobertura Pairwise.** Se divide la cantidad de pares de valores cubiertos por la cantidad de pares permitidos entre columnas distintas. En Complejos son 45/45 para alta y 45/45 para edición. En Canchas son 99/99 para alta y 8/8 para ajuste. El modelo excluye combinaciones con dos entradas inválidas simultáneas. Cada fila puede cubrir varios pares. [Factores, restricciones y matrices del equipo](04-matrices-pairwise.md)

Para demostrar el numerador en vivo, este bloque cuenta los pares distintos en los ejemplos Gherkin de cada operación. Compara la salida con los denominadores de la matriz.

```powershell
$pares = @{}
Get-ChildItem ui-bdd/features/*.feature | Get-Content | ForEach-Object {
    $celdas = @($_.Trim().Trim('|').Split('|') | ForEach-Object { $_.Trim() })
    if ($celdas[0] -match '^(CO-I|CO-U|CA-I|CA-U)-\d+$') {
        $grupo = $Matches[1]
        if (!$pares.ContainsKey($grupo)) {
            $pares[$grupo] = [System.Collections.Generic.HashSet[string]]::new()
        }
        # Las columnas intermedias son factores. La primera es el ID y la última el resultado.
        for ($i = 1; $i -lt $celdas.Count - 2; $i++) {
            for ($j = $i + 1; $j -lt $celdas.Count - 1; $j++) {
                [void]$pares[$grupo].Add("$i=$($celdas[$i])|$j=$($celdas[$j])")
            }
        }
    }
}
$pares.Keys | Sort-Object | ForEach-Object { "$_  $($pares[$_].Count) pares cubiertos" }
```

<a id="cobertura"></a>

## 6. Medir la cobertura y defender los porcentajes

El reporte UI cuenta escenarios. Para responder «¿qué porcentaje de las líneas o ramas se ejecutó?», indica **qué suite produjo la medición**. Los siguientes comandos ejecutan las suites instrumentadas de cada proyecto y generan reportes independientes.

**Backend · NestJS con Jest.** Desde la raíz del frontend:

```powershell
Push-Location ../back-canchas-deportivas
npm.cmd run test:cov -- --runInBand
Pop-Location
```

```powershell
Start-Process ../back-canchas-deportivas/coverage/lcov-report/index.html
```

**Frontend · Angular con Karma y Jasmine.** Usa Chrome instalado. El comando termina al completar una sola corrida.

```powershell
npm.cmd test -- --watch=false --browsers=ChromeHeadless --code-coverage
```

```powershell
Start-Process ./coverage/frontcanchasdeportivas/index.html
```

En el HTML, empieza por el total, abre una carpeta y selecciona un archivo. Muestra una línea cubierta, una sin ejecutar y una condición con cobertura parcial si la hay.

| Columna | Qué mide |
|---|---|
| Statements | Sentencias ejecutadas sobre las instrumentadas. |
| Branches | Alternativas de decisión recorridas sobre las instrumentadas. Un `if` puede ejecutarse y tener una alternativa pendiente. |
| Functions | Funciones invocadas sobre las instrumentadas. |
| Lines | Líneas ejecutables alcanzadas sobre las instrumentadas. |

**Ejemplo individual de código.** Para medir el caso de uso de reserva temporal con su propio archivo de pruebas, ejecuta Jest desde el backend. El reporte de este comando tiene su propia carpeta y su denominador se limita al archivo seleccionado.

```powershell
Push-Location ../back-canchas-deportivas
npm.cmd test -- --runInBand --runTestsByPath src/modules/reservations/application/use-cases/create-temporal-reservation.use-case.spec.ts --coverage --collectCoverageFrom=modules/reservations/application/use-cases/create-temporal-reservation.use-case.ts --coverageDirectory=../coverage/defensa-reserva
Pop-Location
```

**Respuesta breve para la defensa.** «En Playwright muestro cuántos de los 62 escenarios ejecuté y cuántos aprobaron. En la matriz muestro qué pares de entrada cubrí. Para hablar de líneas, ramas y funciones abro el reporte instrumentado de Jest o Karma e indico el proyecto, la suite y el archivo medido». El proyecto también conserva una [medición de NestJS con V8 y c8 para la integración EC4](../ec4/marcelo/cobertura.md). Sus porcentajes corresponden a esa etapa.

Para mostrar el archivo de reserva temporal después de ejecutar el comando individual de Jest, abre el HTML y selecciona `create-temporal-reservation.use-case.ts`. En la medición del 8 de diciembre sus 14 pruebas pasaron. El 100 % de líneas y ramas corresponde a ese archivo.

```powershell
Start-Process ../back-canchas-deportivas/coverage/defensa-reserva/lcov-report/index.html
```

## 7. Preguntas que puede hacer el docente

| Pregunta | Respuesta que puedes dar | Qué mostrar |
|---|---|---|
| ¿Qué cambió desde EC4? | Antes ejecutábamos escenarios de integración contra la API. En esta entrega Playwright abre Angular y reproduce las acciones del usuario mediante Page Objects. | Ejecuta un caso con `--headed` y señala el botón que pulsa. |
| ¿Dónde está el código de una prueba? | Empiezo en la fila de Gherkin, busco la frase en los steps y sigo el método hasta el Page Object y la aserción. | CA-U-05 en la sección 3. |
| ¿Cómo sabes que el rechazo funciona? | Compruebo el mensaje y el estado posterior. Para CA-U-05 vuelvo a abrir el listado y la misma cancha conserva 150 Bs/h. | Diálogo, captura posterior y comparación por ID. |
| ¿Qué aporta POM? | Centraliza las interacciones con cada pantalla. Varios ejemplos pueden usar el mismo método para rellenar el formulario o verificar una fila. | `CanchasPage` y sus llamadas desde los steps. |
| ¿Por qué el ajuste tiene ocho casos? | Hay dos tarifas previas, 80 y 150, y cuatro nuevas, 0, 1, 2 y 120. Al tener dos factores, cubrir sus ocho pares requiere las ocho combinaciones. | Tabla de ejemplos CA-U. |
| ¿Cómo compruebas una baja lógica? | Parto de una cancha activa, confirmo la baja, recargo y verifico que el mismo ID aparece inactivo y ofrece la acción «Habilitar». | CA-D-01. |
| ¿Cómo distingues prueba individual, bloque y suite? | Un ID selecciona un ejemplo, una etiqueta reúne los escenarios del módulo y el comando general ejecuta los tres features. | Compara `--grep PR-H-01`, `--grep '@mateo'` y la ejecución sin filtro. |
| ¿Cómo se midió el código ejecutado por los 62 escenarios UI? | La corrida UI guardó resultados de escenarios y capturas. Los porcentajes de código disponibles vienen de ejecuciones independientes de Jest y Karma. Para atribuir líneas a los 62 escenarios haría falta instrumentar esa misma corrida. | Reporte Playwright y HTML de cobertura de cada proyecto. |
| ¿Por qué puede haber 100 % del plan ejecutado y 96,77 % de aprobación? | Se intentaron los 62 escenarios y pasaron 60. El primero divide ejecutados entre diseñados. El segundo divide aprobados entre ejecutados. | Los campos del JSON de la corrida general. |
| ¿Un caso que aprobó individualmente cambia el resultado general? | Registro ambas corridas. PR-H-01 agotó el tiempo en la general y después pasó individualmente. | Fecha, alcance y resultado de cada ejecución. |

## 8. Simulacro práctico y repaso

| Si el docente dice… | Qué haces en la defensa |
|---|---|
| «Muéstrame una prueba de Mateo» | Abre PR-H-01 en el feature, calcula los 50 Bs, señala el step que verifica el saldo y ejecuta el caso con navegador visible. |
| «Ahora una entrada inválida» | Ejecuta CA-U-05. Antes de empezar, anticipa el aviso y el valor de 150 Bs/h que debe conservarse. |
| «Muéstrame tu código» | Abre la función que implementa el paso, sigue la llamada al Page Object y señala el `expect` que decidiría si la prueba falla. |
| «Ahora ejecuta todo» | Guarda el reporte individual si deseas conservarlo, lanza la suite general, abre su HTML y lee del JSON cuántos se ejecutaron, aprobaron y fallaron. |
| «¿Y la cobertura?» | Pregunta si quiere ver pares de datos, escenarios o código. Para código, elige backend o frontend, ejecuta el comando de la sección 6 y abre un archivo en el reporte. |
| «Falló durante la exposición» | Abre el escenario en el HTML, lee el primer paso fallido, observa la captura y conserva esa corrida. Repite únicamente su ID con `--debug`. Explica lo observado en cada intento. |

**Plan de una hora.** Dedica 10 minutos a la apertura y a los roles, 10 a las dos tablas y las matrices, 10 a narrar una reserva con sus montos, 20 a ejecutar y abrir los reportes y 10 a contestar preguntas de cobertura mostrando un archivo real.

**Chuleta de terminal.** Desde el frontend y con la preparación de la sección 5 completada:

| Para… | Comando |
|---|---|
| Listar los 62 | `npm.cmd run test:ui-bdd:list` |
| Mostrar una prueba de Mateo | `npm.cmd run test:ui-bdd -- --grep PR-H-01 --headed` |
| Ejecutar toda la entrega | `npm.cmd run test:ui-bdd` |
| Ver el resultado y sus adjuntos | `npm.cmd run test:ui-bdd:report` |
| Medir código del frontend | `npm.cmd test -- --watch=false --browsers=ChromeHeadless --code-coverage` |
| Medir código del backend desde el frontend | `npm.cmd --prefix ../back-canchas-deportivas run test:cov -- --runInBand` |

### Fuentes de la entrega

El código y los datos vigentes están en los [features](../../ui-bdd/features), los [steps](../../ui-bdd/steps), los [Page Objects](../../ui-bdd/pages) y las [matrices Pairwise](04-matrices-pairwise.md). Para preparar el informe, Ostin puede consultar las evidencias por responsable y contrastarlas con el resultado de la corrida que vaya a citar. [Mateo](evidencias-mateo/README.md) · [Marcelo](evidencias-marcelo/corrida.json) · [Robert](evidencias-robert/README.md)
