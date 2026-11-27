# EC4 de SportReserva · Ejecución del proceso principal

Mateo automatiza **PR-01** con Gherkin en español y Playwright por HTTP. Un cliente reserva una hora, presenta su comprobante y, después del cobro completo, anula esa misma reserva. El escenario se ejecuta desde la terminal con las sesiones de cliente y secretaría. Administración prepara un complejo, una cancha y un horario exclusivos para cada ejecución.

## Repetir PR-01 en local

1. La ejecución se verificó con Node 22.20 y los dos repositorios en carpetas hermanas llamadas `FrontCanchasDeportivas` y `back-canchas-deportivas`. Desde el backend, ejecutar `npm ci` y `npm run build` para generar la aplicación Nest que arrancará Playwright.
2. Desde el frontend, ejecutar `npm ci`. Si todavía falta `.env.e2e`, copiar [.env.e2e.example](../../../.env.e2e.example) con ese nombre. Conservar los valores de EC3 si el archivo ya existe.
3. En `.env.e2e`, establecer `E2E_RUN=true` y completar los pares `EC4_CLIENTE_EMAIL` / `EC4_CLIENTE_PASSWORD`, `EC4_SECRETARIA_EMAIL` / `EC4_SECRETARIA_PASSWORD` y `EC4_ADMIN_EMAIL` / `EC4_ADMIN_PASSWORD`. El modo local admite las mismas cuentas de demostración que usa [el login del proyecto](../../../src/app/pages/login/login.ts). El archivo con los valores queda excluido de Git.
4. Desde el frontend, comprobar los tipos y ejecutar PR-01 con estos comandos.

   ```powershell
   npm run test:ec4:typecheck
   npm run test:ec4:local -- --grep PR-01
   ```

El segundo comando vincula el Gherkin con sus pasos TypeScript, arranca la API Nest en el puerto local 3104 y la cierra al terminar. Usa los repositorios en memoria del propio backend. En este modo el servicio de comprobantes devuelve una URL simulada. La prueba se ejecuta por HTTP con Angular cerrado y sin abrir un navegador. Playwright imprime el resultado en la terminal y permite consultar después el reporte con `npm run test:ec4:report`.

## Qué verifica el escenario

El [archivo de escenarios](../../../ec4/features/reserva.feature) expresa el comportamiento del cliente y de secretaría. Las [definiciones de pasos](../../../ec4/steps/reserva.steps.ts) contienen las peticiones y las comprobaciones. Cada fila describe lo que Ostin puede explicar en las secciones de implementación y ejecución del informe.

| Paso de negocio | Acción y comprobación |
| --- | --- |
| Elegir una hora disponible | El cliente consulta el precio y la disponibilidad de la cancha preparada. Las dos franjas de media hora deben estar libres para cubrir la hora completa. |
| Reservar | El cliente crea la reserva. Se guarda el ID devuelto, se verifica la cancha y se consulta el saldo de ese ID. Deben quedar Bs 100 pendientes y la reserva en estado temporal. |
| Presentar el comprobante | El cliente envía un PNG sintético. Se guarda el ID del anticipo y se consultan por separado el estado del comprobante y el saldo de la reserva. El dinero pagado sigue en Bs 0. |
| Validar el anticipo | Secretaría valida el pago identificado en el paso anterior. El cliente consulta otra vez su reserva. Debe estar confirmada, con Bs 25 pagados y Bs 75 pendientes. |
| Cobrar el saldo | Secretaría consulta cuánto falta y registra ese importe en efectivo. El cliente comprueba el saldo cero y la existencia de un pago final validado por el importe correspondiente. |
| Anular | El cliente solicita la anulación con un motivo. Una nueva consulta debe devolver el ID original, el estado cancelado y el saldo en cero. |

## Resultado para el informe

PR-01 pasó en la API local con repositorios en memoria. El [registro de ejecución](evidencia-pr-01.json) conserva el resultado de Playwright, las versiones de referencia y el recorrido observado. Las cinco lecturas de saldo corresponden a una sola reserva. Al repetir dos veces el escenario en una misma instancia, ambas ejecuciones pasaron con distintos IDs de cancha y reserva.

| Después de | Estado observado | Pagado (Bs) | Pendiente (Bs) |
| --- | --- | ---: | ---: |
| Crear la reserva | `TEMPORAL` | 0 | 100 |
| Presentar el comprobante | `PENDING_VALIDATION` | 0 | 100 |
| Validar el anticipo | `CONFIRMED` | 25 | 75 |
| Cobrar el saldo | `CONFIRMED` | 100 | 0 |
| Anular | `CANCELLED` | 100 | 0 |

Cada ejecución escribe el reporte HTML en `ec4/artifacts/html/` y el resultado JSON en `ec4/artifacts/results.json`. El adjunto **Recorrido de PR-01** contiene los IDs y los saldos observados hasta el último paso alcanzado. Conservar los reportes de la corrida que se vaya a entregar antes de ejecutar otra. La cobertura del backend corresponde a la medición de Marcelo.

## Incorporar Complejo y Cancha y ejecutar el equipo

1. Marcelo y Robert agregan sus archivos en [ec4/features](../../../ec4/features) y sus definiciones en [ec4/steps](../../../ec4/steps) con el sufijo `.steps.ts`. En cada archivo de pasos, importar `Given`, `When` y `Then` desde `../fixtures`. Incluir el ID del caso en el título. Para un esquema con ejemplos, usar una columna `id` e incluir `<id>` en el título.
2. Las [fixtures compartidas](../../../ec4/fixtures.ts) exponen `adminApi`, `clientApi` y `secretaryApi` según el rol necesario. Las rutas se escriben relativas a `/api/v1/`, por ejemplo `admin/complexes`. Un caso puede pedir `complexId` o `courtId` para recibir un registro propio. Su limpieza se ejecuta al terminar el caso, incluso si falla una comprobación.
3. Mateo comprueba el inventario con `npm run test:ec4 -- --list --reporter=list`. Al integrar los tres bloques deben aparecer PR-01, CO-01 a CO-08 y CA-01 a CA-08, una vez cada uno.
4. Para la ejecución con persistencia y cobertura, Marcelo arranca el backend instrumentado del ambiente de pruebas. Mateo configura `E2E_API_URL` y las cuentas de ese ambiente en `.env.e2e`, y ejecuta `npm run test:ec4`. Este comando utiliza la API ya iniciada. Conservar el reporte, los commits del frontend y del backend y la medición de cobertura de esa misma ejecución.
