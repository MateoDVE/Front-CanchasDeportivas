# EC4 de SportReserva · Cobertura del backend

Marcelo realiza la medición de cobertura del backend NestJS durante la ejecución de los escenarios de integración de EC4, utilizando la instrumentación nativa de V8 y c8 para generar los reportes.

## Herramientas

- Node.js 22.20.0 en la corrida conjunta y 22.23.2 en la preliminar.
- V8 Code Coverage.
- c8 10.1.3.
- Playwright 1.65.1.
- Playwright BDD 9.2.1.
- PowerShell.

## Repetir la medición de cobertura

Abre dos terminales en las carpetas hermanas del proyecto. Usa `back-canchas-deportivas` para iniciar la API con cobertura y `FrontCanchasDeportivas` para ejecutar Playwright.

### Terminal A · Backend

Desde `back-canchas-deportivas`, compila la aplicación para generar `dist/main.js`.

```powershell
npm run build
```

Registrar la versión y el estado del repositorio:

```powershell
git rev-parse HEAD
git status --short
```

Preparar una carpeta exclusiva para la medición y activar V8:

```powershell
$entrada = (Resolve-Path 'dist/main.js').Path

$medicion = Join-Path (Get-Location).Path ('coverage/ec4/' + [guid]::NewGuid().ToString('N'))

$crudos = Join-Path $medicion 'v8'

New-Item -ItemType Directory -Path $crudos -Force | Out-Null

git rev-parse HEAD | Out-File (Join-Path $medicion 'backend-commit.txt')

git status --short | Out-File (Join-Path $medicion 'backend-status.txt')

$env:NODE_V8_COVERAGE = $crudos
$env:PORT = '3105'

Push-Location $medicion

$env:SUPABASE_URL = $null
$env:SUPABASE_SERVICE_ROLE_KEY = $null
$env:SUPABASE_ANON_KEY = $null
$env:RESEND_API_KEY = $null
$env:NODE_ENV = 'test'
$env:JWT_SECRET = [guid]::NewGuid().ToString('N')

node --enable-source-maps --interactive --require $entrada
```

El backend inicia en el puerto 3105 utilizando los repositorios en memoria. Mantener esta terminal abierta durante la ejecución de las pruebas.

### Terminal B · Frontend

Configurar `.env.e2e` con `E2E_RUN=true` y las credenciales correspondientes al ambiente de pruebas.

Registrar la versión del frontend:

```powershell
git rev-parse HEAD
git status --short
```

Configurar la dirección del backend instrumentado:

```powershell
$env:E2E_API_URL = 'http://127.0.0.1:3105/api/v1'
```

Comprobar los tipos y el inventario de escenarios:

```powershell
npm run test:ec4:typecheck

npm run test:ec4 -- --list --reporter=list
```

Para repetir la medición preliminar:

```powershell
npm run test:ec4 -- --grep-invert CA-
```

Para medir los 17 escenarios integrados en `main`, ejecuta la suite completa contra la API del puerto 3105.

```powershell
npm run test:ec4
```

No utilizar `test:ec4:local` durante esta medición, debido a que iniciaría otra instancia del backend.

Conservar los archivos de `ec4/artifacts/` antes de ejecutar nuevamente las pruebas.

### Terminal A · Generar los resultados

Una vez terminados todos los escenarios y la limpieza de las fixtures, ejecutar en la consola interactiva de Node.js:

```javascript
require('node:v8').takeCoverage()
```

Cerrar Node.js:

```text
.exit
```

Regresar a PowerShell y generar el reporte:

```powershell
Pop-Location

$env:NODE_V8_COVERAGE = $null

Get-ChildItem -Path $crudos -Filter '*.json'

$reporte = Join-Path $medicion 'reporte'

$opcionesC8 = @(
    'report',
    '--temp-directory', $crudos,
    '--report-dir', $reporte,
    '--all',
    '--include', 'dist/**/*.js',
    '--reporter', 'text-summary',
    '--reporter', 'html',
    '--reporter', 'json-summary'
)

npx.cmd --yes c8@10.1.3 @opcionesC8
```

Consultar el resumen:

```powershell
Get-Content (Join-Path $reporte 'coverage-summary.json')
```

Abrir el reporte HTML:

```powershell
Invoke-Item (Join-Path $reporte 'index.html')
```

## Resultado de los 17 escenarios para el informe

La API Nest recibió el proceso de reserva, los ocho escenarios de Complejo y los ocho de Cancha. Playwright registró 17 aprobados en 2,45 segundos, con cero fallos, omisiones y reintentos. Se utilizó una instancia nueva en memoria. El comando de arriba usa el puerto 3105 como ejemplo. El registro de la ejecución identifica el puerto asignado y las versiones probadas. [Resultados y adjuntos](../evidencias/resultados.json)

| Métrica | Cubierto | Total | Cobertura |
| --- | ---: | ---: | ---: |
| Sentencias | 6.604 | 11.095 | 59,52 % |
| Ramas | 396 | 567 | 69,84 % |
| Funciones | 338 | 545 | 62,01 % |
| Líneas | 6.604 | 11.095 | 59,52 % |

El resumen de c8 conserva el total y los contadores por archivo con rutas relativas al backend. [Resumen c8](../evidencias/coverage-summary.json) · [Captura del resumen](../evidencias/cobertura-resumen.png) · [Captura del caso de uso](../evidencias/cobertura-baja-complejo.png)

En la corrida preliminar de nueve casos se obtuvo 58,75 % de líneas. Ambas mediciones están identificadas por separado en el [registro de cobertura](evidencia-cobertura.json).

## Cobertura de los componentes de Complejo

| Archivo | Lines | Branches | Functions |
| --- | ---: | ---: | ---: |
| create-complex.use-case.ts | 100 % | 60 % | 60 % |
| deactivate-complex.use-case.ts | 100 % | 75 % | 100 % |
| update-complex.use-case.ts | 95,65 % | 62,5 % | 100 % |
| in-memory-complex.repository.ts | 94,87 % | 71,42 % | 100 % |
| supabase-complex.repository.ts | 9,87 % | 0 % | 0 % |
| admin-complexes.controller.ts | 85,84 % | 100 % | 66,66 % |
| create-complex.dto.ts | 100 % | 100 % | 100 % |
| update-complex.dto.ts | 100 % | 100 % | 100 % |

## Análisis de un archivo

El archivo analizado es:

`src/modules/complexes/application/use-cases/deactivate-complex.use-case.ts`

| Métrica | Cobertura |
| --- | ---: |
| Statements | 100% (14/14) |
| Branches | 75% (3/4) |
| Functions | 100% (3/3) |
| Lines | 100% (14/14) |

El método busca un complejo mediante su identificador, cambia su estado y actualiza el registro.

```typescript
async execute(id: number): Promise<void> {
  const complex = await this.complexes.findById(id);

  if (!complex)
    throw new EntityNotFoundException('El complejo no existe.');

  complex.deactivate();
  await this.complexes.update(complex);
}
```

La rama pendiente de cubrir corresponde a la condición en que el complejo no existe.

CO-08 verifica la baja lógica satisfactoria de un complejo activo. La cobertura acumulada también incluye las desactivaciones realizadas durante la limpieza de las fixtures.

## Alcance y limitaciones

La medición se realizó con repositorios en memoria y almacenamiento de comprobantes simulado, sin utilizar una instancia real de Supabase.

La cobertura corresponde al backend compilado en `dist`, incluyendo los archivos elegibles no ejecutados mediante `--all` y utilizando los mapas de código fuente para presentar los resultados TypeScript.

La medición incluye el arranque de NestJS, la autenticación, la preparación de datos, las operaciones de los escenarios y la limpieza posterior.

Una aprobación del 100% de los escenarios no significa una cobertura del 100% del código.

Durante el cierre de la primera medición se presentó el mensaje `Precise coverage has not been started` después de ejecutar `stopCoverage()` y salir de Node.js. Los archivos JSON ya habían sido generados y c8 pudo procesarlos.

Para las próximas mediciones se utilizará una llamada a `takeCoverage()` seguida de `.exit`, sin detener manualmente la instrumentación.

## Evidencia para Ostin

El backend correspondía a c3d9131, con árbol de trabajo limpio. El frontend partió de b108c3e e incluyó las correcciones locales de la ruta y de los rechazos de tarifa. El registro guarda ambos commits completos, el estado de Git antes de la ejecución y las huellas SHA-256 de los dos archivos de código corregidos. [Medición definitiva](evidencia-cobertura.json) · [Reporte de Playwright](../evidencias/reporte-playwright.html)
