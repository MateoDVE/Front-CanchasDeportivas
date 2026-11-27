# Marcelo · Medir la cobertura de la corrida conjunta

Ostin recibe el resumen de cobertura del backend, una captura legible del resumen, otra del detalle de un archivo y una explicación del alcance. Mateo entrega el reporte de los 17 casos ejecutados contra el mismo proceso. Este procedimiento propone **V8 de Node y c8 10.1.3** para medir el código que recorren las peticiones HTTP. Los porcentajes se completan después de la corrida.

## Preparar la medición

Acuerda con Mateo el ambiente antes de empezar. Para ensayar pueden utilizar la API Nest en memoria y etiquetar así la evidencia. Para acreditar la integración con la base de datos, usen una instancia exclusiva de pruebas preparada para las escrituras del equipo. Anoten qué adaptador de persistencia y qué almacenamiento de comprobantes se usaron. PR-01 ya tiene una ejecución individual en memoria.

Trabajen en dos terminales PowerShell. **Marcelo maneja el proceso del backend en A. Mateo lanza Playwright desde el frontend en B.** En ambos repositorios, anoten `git rev-parse HEAD` y revisen `git status --short` para identificar los cambios locales incluidos en la corrida.

### Terminal A · Marcelo prepara y arranca Nest

Desde `back-canchas-deportivas`, con las dependencias instaladas, compila una versión con sus mapas de fuentes. La carpeta nueva por corrida conserva las mediciones anteriores y separa los datos crudos de cada ejecución.

```powershell
npm run build
$entrada = (Resolve-Path 'dist/main.js').Path
$medicion = Join-Path (Get-Location).Path ('coverage/ec4/' + [guid]::NewGuid().ToString('N'))
$crudos = Join-Path $medicion 'v8'
New-Item -ItemType Directory -Path $crudos -Force | Out-Null
$env:NODE_V8_COVERAGE = $crudos
$env:PORT = '3105'
Push-Location $medicion
```

Elige **un** arranque. El directorio de trabajo nuevo evita cargar por accidente el `.env` habitual del backend. En una terminal dedicada, estas asignaciones preparan el modo en memoria con las cuentas demo existentes.

```powershell
$env:SUPABASE_URL = $null
$env:SUPABASE_SERVICE_ROLE_KEY = $null
$env:SUPABASE_ANON_KEY = $null
$env:RESEND_API_KEY = $null
$env:JWT_SECRET = [guid]::NewGuid().ToString('N')
node --enable-source-maps --interactive --require $entrada
```

Para el arranque **con persistencia**, abre una sesión limpia con las variables del ambiente de pruebas, conserva el puerto y la carpeta de cobertura del primer bloque y ejecuta Nest con el archivo de configuración de esa instancia. Por ejemplo, `node --env-file="RUTA_AL_ENV_DE_PRUEBAS" --enable-source-maps --interactive --require $entrada`. Sustituye la ruta por el archivo real del equipo y comprueba el destino antes de ejecutar. Registra solo el nombre del ambiente en la evidencia.

Espera el mensaje de arranque de Nest en el puerto 3105. Deja abierta la consola interactiva de Node para poder guardar los contadores al finalizar.

### Terminal B · Mateo ejecuta los escenarios

Desde `FrontCanchasDeportivas`, configura en `.env.e2e` las cuentas de prueba de esa instancia. Ejecuta primero el inventario y después la suite.

```powershell
$env:E2E_API_URL = 'http://127.0.0.1:3105/api/v1'
npm run test:ec4 -- --list --reporter=list
npm run test:ec4
```

El inventario final debe contener PR-01, ocho CO y ocho CA. Si solo han incorporado parte de los escenarios, identifiquen la medición como **parcial**. `test:ec4` llama a la instancia iniciada en A. El comando `test:ec4:local` levanta su propio servidor en otro puerto y se utiliza para el ensayo individual.

Mateo conserva `ec4/artifacts/results.json` y la carpeta `ec4/artifacts/html/` antes de iniciar otra corrida. Cuando termine también la limpieza de fixtures, avisa a Marcelo.

### Terminal A · Marcelo guarda los contadores y genera el HTML

En el indicador `>` de **Node**, escribe estas líneas. La primera guarda los datos de V8 aun cuando Nest sigue escuchando y la segunda termina la toma de cobertura. [Referencia de Node sobre V8](https://nodejs.org/docs/latest-v22.x/api/v8.html#v8takecoverage)

```text
require('node:v8').takeCoverage()
require('node:v8').stopCoverage()
.exit
```

De vuelta en **PowerShell**, regresa al backend y genera los reportes desde su raíz. La primera invocación de `npx` puede descargar la versión indicada de c8 en la caché de npm.

```powershell
Pop-Location
$env:NODE_V8_COVERAGE = $null
Get-ChildItem -Path $crudos -Filter '*.json'
$reporte = Join-Path $medicion 'reporte'
$opcionesC8 = @(
  'report', '--temp-directory', $crudos, '--report-dir', $reporte,
  '--all', '--include', 'dist/**/*.js',
  '--reporter', 'text-summary', '--reporter', 'html', '--reporter', 'json-summary'
)
npx.cmd --yes c8@10.1.3 @opcionesC8
Get-Content (Join-Path $reporte 'coverage-summary.json') -Raw |
  ConvertFrom-Json | Select-Object -ExpandProperty total
```

**Alcance de esta receta.** Se incluyen los archivos JavaScript compilados del backend bajo `dist`, con los archivos sin ejecutar dentro del denominador. Los mapas `.js.map` de la compilación permiten presentar el detalle TypeScript. La medición también recoge el arranque de Nest y las peticiones de preparación y limpieza que hicieron las fixtures. Al describir un módulo específico, identifícalo como tal junto al total del backend. [Opciones de c8](https://github.com/bcoe/c8/blob/v10.1.3/README.md)

El procedimiento se comprobó con los ejemplos CO-08 y CA-06 sobre la API en memoria. Ambos pasaron. El HTML y el JSON incluyeron `deactivate-complex.use-case.ts` y permitieron comprobar que se ejecutó código de la baja de Complejo. Para el informe, repitan la medición con la suite conjunta y conserven los resultados de esa corrida.

## Revisar y entregar

- Abre `reporte/index.html` y coteja su resumen con `coverage-summary.json`. Guarda una captura donde se lean **líneas, ramas, funciones y sentencias**. Para cada métrica transcribe el porcentaje y, cuando esté disponible, cubierto/total.
- Abre en el HTML un archivo que puedas relacionar con una prueba, por ejemplo el caso de uso que desactiva un complejo. Captura el detalle y explica qué línea ejercita CO-08. El reporte acumula todas las peticiones de la corrida. Si hay una rama pendiente, identifica la condición concreta. Si el archivo está completo, elige otro que muestre una ruta pendiente.
- Si `v8` está vacío, comprueba en A que `NODE_V8_COVERAGE` estaba definido antes de arrancar Node y que ejecutaste `takeCoverage()` en ese proceso. Si el HTML solo muestra el arranque, contrasta el puerto de B con el de A. Si muestra archivos compilados difíciles de interpretar, revisa que los mapas y el código fuente pertenezcan al mismo build.
- Entrega a Ostin el resumen, las capturas, el alcance, los comandos, el ambiente y los dos commits junto con el reporte de Mateo. Un porcentaje histórico de Jest corresponde a otra suite. Aunque pasen los 17 casos, la proporción de código recorrido debe leerse del reporte de esta ejecución.
