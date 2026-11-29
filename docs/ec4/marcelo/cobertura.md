# EC4 de SportReserva · Cobertura del backend

Marcelo realiza la medición de cobertura del backend NestJS durante la ejecución de los escenarios de integración de EC4, utilizando la instrumentación nativa de V8 y c8 para generar los reportes.

## Herramientas

- Node.js 22.23.2.
- V8 Code Coverage.
- c8 10.1.3.
- Playwright 1.65.1.
- Playwright BDD 9.2.1.
- PowerShell.

## Repetir la medición de cobertura

La medición requiere dos terminales: una para iniciar el backend instrumentado y otra para ejecutar las pruebas desde el frontend.

### Terminal A · Backend

Desde la raíz del backend, compilar la aplicación:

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
npm run test:ec4 -- --grep "CO-|PR-01"
```

Para realizar la medición definitiva, una vez integrados los 17 escenarios:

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

## Resultado preliminar para el informe

La medición se realizó el 28/11/2026 ejecutando los escenarios CO-01 a CO-08 y PR-01.

Los nueve escenarios fueron aprobados, sin fallos, reintentos ni escenarios omitidos.

| Métrica | Cubierto | Total | Cobertura |
| --- | ---: | ---: | ---: |
| Statements | 6519 | 11095 | 58,75% |
| Branches | 383 | 556 | 68,88% |
| Functions | 331 | 545 | 60,73% |
| Lines | 6519 | 11095 | 58,75% |

El [registro de cobertura](evidencia-cobertura.json) conserva los resultados numéricos, versiones y condiciones de ejecución.

## Cobertura de los componentes de Complejo

| Archivo | Lines | Branches | Functions |
| --- | ---: | ---: | ---: |
| create-complex.use-case.ts | 100% | 60% | 60% |
| deactivate-complex.use-case.ts | 100% | 75% | 100% |
| update-complex.use-case.ts | 95,65% | 62,50% | 100% |
| in-memory-complex.repository.ts | 94,87% | 71,42% | 100% |
| supabase-complex.repository.ts | 9,87% | 0% | 0% |
| admin-complexes.controller.ts | 85,84% | 100% | 66,66% |
| create-complex.dto.ts | 100% | 100% | 100% |
| update-complex.dto.ts | 100% | 100% | 100% |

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

## Medición definitiva pendiente

- [ ] Incorporar los escenarios CA-01 a CA-08 desarrollados por Robert.
- [ ] Comprobar el inventario de los 17 escenarios.
- [ ] Registrar los commits y el estado de ambos repositorios antes de ejecutar.
- [ ] Iniciar una nueva instancia instrumentada del backend.
- [ ] Coordinar con Mateo la ejecución conjunta de los 17 escenarios.
- [ ] Generar el reporte definitivo de Playwright.
- [ ] Generar el reporte definitivo de c8.
- [ ] Actualizar los porcentajes de cobertura de este documento.
- [ ] Actualizar `evidencia-cobertura.json`.
- [ ] Conservar las capturas del resumen general y del archivo detallado.
- [ ] Entregar los resultados definitivos a Ostin.

## Evidencias

Los resultados originales de la medición preliminar se encuentran en:

`coverage/ec4/d204081614da425aaca19f2074c791c0/`

Esta carpeta contiene los archivos JSON de V8 y el reporte generado por c8.

Los resultados de las pruebas se encuentran en:

- `ec4/artifacts/results.json`.
- `ec4/artifacts/html/`.

Versiones de referencia:

- [Frontend registrado durante la medición](https://github.com/MateoDVE/Front-CanchasDeportivas/commit/8147900f026bff767ca180766b409ec34c178964).
- [Frontend actual](https://github.com/MateoDVE/Front-CanchasDeportivas/commit/21ed22e011922f48011b0f73c1be18e643528b23).
- [Backend actual](https://github.com/MateoDVE/Back-CanchasDeportivas/commit/81106aac1373aec1629e7a9dc5bd84d7e0a72667).

Los commits actuales fueron confirmados posteriormente. No se dispone de un registro del estado local de ambos repositorios tomado antes de la medición preliminar.

**Estado: cobertura preliminar completada. Cobertura definitiva pendiente de la ejecución conjunta de los 17 escenarios.**