# EC4 de SportReserva · CRUD de complejos deportivos

Marcelo automatiza los escenarios **CO-01 a CO-08** con Gherkin en español y Playwright por HTTP. Los escenarios verifican el registro, actualización, consulta y baja lógica de complejos deportivos mediante una sesión administrativa.

Cada escenario utiliza sus propios datos de prueba y verifica el resultado mediante consultas posteriores al backend.

## Repetir los escenarios de Complejo en local

1. Desde el backend, ejecutar `npm ci` y `npm run build`.
2. Desde el frontend, ejecutar `npm ci`.
3. Configurar `.env.e2e` con `E2E_RUN=true` y las credenciales administrativas `EC4_ADMIN_EMAIL` y `EC4_ADMIN_PASSWORD`. Conservar las demás variables utilizadas por EC3 y EC4.
4. Comprobar que la ruta del backend definida en `ec4/playwright.local.config.ts` corresponda a la ubicación local del repositorio.
5. Desde el frontend, comprobar los tipos y ejecutar los escenarios:

```powershell
npm run test:ec4:typecheck
npm run test:ec4:local -- --grep CO-
```

La ejecución local arranca la API Nest en el puerto 3104 y utiliza los repositorios en memoria del backend. Las pruebas se realizan mediante HTTP, sin necesidad de iniciar Angular ni abrir un navegador.

Para consultar el reporte:

```powershell
npm run test:ec4:report
```

## Archivos de implementación

| Archivo | Responsabilidad |
| --- | --- |
| [complejos.feature](../../../ec4/features/complejos.feature) | Definición de los ocho escenarios en Gherkin. |
| [complejos.steps.ts](../../../ec4/steps/complejos.steps.ts) | Peticiones HTTP y comprobaciones de los escenarios. |
| [complex.ts](../../../ec4/support/complex.ts) | Tipos, consultas auxiliares y limpieza de registros. |
| [fixtures.ts](../../../ec4/fixtures.ts) | Contexto de ejecución, autenticación, preparación de datos y generación de evidencias. |

## Qué verifican los escenarios

| Caso | Acción y comprobación |
| --- | --- |
| CO-01 | Registrar Complejo Norte en Av. América. Verificar HTTP 201 y comprobar mediante una consulta posterior que los datos coinciden y el complejo está activo. |
| CO-02 | Registrar Complejo Sur en Av. Petrolera. Verificar HTTP 201 y comprobar los datos del registro creado. |
| CO-03 | Intentar registrar un complejo con nombre vacío. Verificar HTTP 400 y comprobar que no se creó ningún registro con la ubicación exclusiva utilizada. |
| CO-04 | Actualizar el nombre de un complejo a Complejo Central. Verificar HTTP 200 y comprobar que mantiene su identificador y los demás datos originales. |
| CO-05 | Actualizar la ubicación de un complejo a Av. Blanco Galindo. Verificar HTTP 200 y comprobar que mantiene su nombre original. |
| CO-06 | Intentar actualizar el nombre de un complejo con un valor vacío. Verificar HTTP 400 y comprobar que conserva los datos originales. |
| CO-07 | Consultar el listado administrativo y localizar un complejo preparado mediante su identificador. Verificar HTTP 200 y comprobar sus datos. |
| CO-08 | Dar de baja un complejo activo. Verificar HTTP 204 y comprobar que permanece en el listado administrativo con `isActive=false`. |

## Resultado para el informe

Los ocho escenarios pasaron satisfactoriamente en la API local con repositorios en memoria.

En la corrida conjunta aprobaron CO-01 a CO-08. En cada caso, el adjunto «Evidencia del CRUD de complejos» conserva el estado HTTP y la lectura posterior. [Resultados de los 17 casos](../evidencias/resultados.json) · [Registro previo del bloque](evidencia-complejos.json)

| Caso | HTTP esperado | HTTP observado | Resultado |
| --- | ---: | ---: | --- |
| CO-01 | 201 | 201 | passed |
| CO-02 | 201 | 201 | passed |
| CO-03 | 400 | 400 | passed |
| CO-04 | 200 | 200 | passed |
| CO-05 | 200 | 200 | passed |
| CO-06 | 400 | 400 | passed |
| CO-07 | 200 | 200 | passed |
| CO-08 | 204 | 204 | passed |

Antes de integrar los tres bloques se hizo una medición preliminar de Complejo y PR-01. Se puede repetir con este filtro.

```powershell
npm run test:ec4:local -- --grep-invert CA-
```

Los nueve escenarios fueron aprobados sin fallos.

El 28/11/2026 se realizó una nueva ejecución contra el backend instrumentado para medir la cobertura. Los nueve escenarios volvieron a pasar, con una duración total de 3,6 segundos.

## Independencia y limpieza

Los escenarios utilizan las sesiones administrativas y las fixtures compartidas de EC4.

Los registros preparados se identifican mediante IDs y los datos exclusivos utilizan identificadores UUID cuando corresponde.

Al finalizar cada escenario, los complejos de prueba se desactivan. La limpieza comprueba previamente su estado para evitar una doble desactivación.

El adjunto **Evidencia del CRUD de complejos** conserva los datos enviados, las respuestas observadas y las consultas posteriores realizadas durante cada escenario.

## Dificultades encontradas

Durante la configuración inicial se encontraron problemas relacionados con la dependencia `playwright-bdd`, la ubicación del backend compilado y las credenciales administrativas.

Estos problemas se resolvieron sincronizando las dependencias, corrigiendo la configuración local y completando las variables de entorno.

## Cobertura del backend

La medición conjunta recorrió 6.604 de las 11.095 líneas del backend (59,52 %). La captura de detalle muestra que la baja de un complejo existente recorre 14 de 14 líneas del caso de uso y 3 de sus 4 ramas. [Procedimiento y resultados](cobertura.md) · [Guía de Ostin](../ostin/README.md)
