# Guía de estudio y defensa EC4 — SportReserva

Gestión de Calidad de Sistemas | 2 de diciembre de 2026

## 1. Qué hicimos y cómo explicarlo

**Respuesta de apertura (30 segundos):** En EC4 aplicamos BDD para describir el comportamiento esperado de SportReserva en lenguaje Gherkin y automatizamos los escenarios con TypeScript y Playwright. Probamos las operaciones CRUD de complejos y canchas, además del proceso completo de reserva, pago y anulación. Ejecutamos 17 escenarios de integración contra NestJS conectado a Supabase: 13 positivos y 4 negativos, todos aprobados. Medimos también la cobertura del backend con V8 y c8.

### Conceptos fundamentales

| Concepto | Qué significa | Ejemplo nuestro |
|---|---|---|
| BDD (Behavior Driven Development) | Desarrollo guiado por comportamiento observable, expresado en términos del negocio. | Una cancha no debe registrarse con tarifa cero. |
| Gherkin | Lenguaje estructurado para describir características y escenarios. | Dado, Cuando, Entonces, Y. |
| Feature | Característica funcional que agrupa escenarios. | Administración de complejos deportivos. |
| Scenario | Ejemplo concreto de comportamiento esperado. | CO-03 rechaza nombre vacío. |
| Scenario Outline | Plantilla de escenario parametrizada con una tabla de ejemplos. | CO-01 y CO-02 comparten pasos, pero tienen datos diferentes. |
| Step Definition | Función que conecta un paso textual con código ejecutable. | When envía POST; Then comprueba HTTP 201 y los datos. |
| Fixture | Preparación y recursos reutilizables de una prueba. | Sesión administrativa autenticada, complejo de prueba, cancha preparada. |
| Assertion | Comparación entre resultado esperado y observado. | expect(response.status()).toBe(400). |
| Happy path (HP) | Operación válida que debe funcionar. | Registrar una cancha a 100 Bs/h. |
| Unhappy path (UP) | Entrada inválida o situación que debe rechazarse correctamente. | Actualizar tarifa a cero. |
| CRUD | Create, Read, Update, Delete. | Alta, consulta, modificación y baja lógica. |
| Prueba de integración | Verifica que varios componentes reales colaboren correctamente. | API, validaciones, lógica de negocio y persistencia. |
| Cobertura | Proporción de código ejecutado durante las pruebas. | 64,75 % de líneas del backend. |

**BDD no es una herramienta ni sinónimo de pruebas:** Gherkin expresa el comportamiento; Playwright ejecuta las pruebas; TypeScript implementa los pasos. TDD suele comenzar con pruebas de código que guían la implementación; BDD enfatiza ejemplos del comportamiento del negocio. Pueden complementarse.

### Ejemplo de Gherkin y su traducción a código

```gherkin
Escenario: CA-06 Conservar la tarifa cuando se rechaza un precio cero
  Dado que el administrador tiene una cancha con una tarifa de 100 Bs por hora
  Cuando intenta cambiar la tarifa de esa cancha a 0 Bs por hora
  Entonces la cancha conserva su tarifa de 100 Bs por hora
```

- Dado: prepara y verifica el estado inicial.
- Cuando: realiza la acción (PUT con tarifa cero).
- Entonces: comprueba HTTP 400 y consulta nuevamente la cancha para verificar que conserva 100 Bs.

Ejemplo didáctico simplificado de una aserción (no copia literal del step):

```ts
expect(response.status()).toBe(400);
expect(observed.pricePerHour).toBe(100);
```

Una prueba negativa aprobada significa que el sistema rechazó correctamente la operación, no que la prueba falló.

### Arquitectura y alcance

Angular → API REST NestJS → lógica de aplicación/dominio → repositorios → PostgreSQL en Supabase. Supabase Storage almacena comprobantes. La API valida DTOs y aplica autenticación JWT y autorización por rol. El backend se organiza en presentación, aplicación, dominio e infraestructura.

Las pruebas EC4 llaman a la API directamente; no hacen clic en pantallas Angular. Que Playwright pueda automatizar navegadores no significa que lo hayamos utilizado de esa manera en esta entrega. Tampoco son pruebas unitarias aisladas ni una verificación exhaustiva de todos los flujos de la interfaz.

## 2. Las dos tablas seleccionadas

### complexes (complejos deportivos)

| Campo | Función |
|---|---|
| id | Identificador entero, clave primaria. |
| name | Nombre del complejo. |
| location | Ubicación. |
| contact_info | Información de contacto. |
| payment_qr_url | Referencia al QR de pago. |
| is_active | Estado activo/inactivo. |

También contiene campos de auditoría. La API usa nombres camelCase como `contactInfo` e `isActive`, mientras la BD usa snake_case. El nombre vacío se rechaza mediante las validaciones de entrada; no debemos afirmar que una restricción NOT NULL por sí sola impide una cadena vacía.

### courts (canchas)

| Campo | Función |
|---|---|
| id | Identificador entero, clave primaria. |
| complex_id | Clave foránea a complexes.id. |
| name | Nombre de la cancha. |
| court_type | Clave foránea al catálogo court_types.code. |
| price_per_hour | Tarifa positiva y finita por hora. |
| images | Información de imágenes en JSONB. |
| cover_image_url | Imagen de portada. |
| is_active | Estado activo/inactivo. |

También contiene campos de auditoría. Una cancha pertenece a un complejo; un complejo puede tener muchas canchas (1:N). Las reservas se relacionan con canchas y usuarios; los pagos con reservas. Los horarios e incidencias también dependen de las canchas.

**¿Por qué estas tablas?** Son datos fundamentales para ofrecer disponibilidad y reservar. Permiten probar altas, consultas, cambios, bajas y validaciones, además de una relación padre-hijo real.

### Endpoints que debes memorizar

Todos tienen prefijo `/api/v1`.

| Operación | Complejos | Canchas |
|---|---|---|
| Crear | POST /admin/complexes → 201 | POST /admin/courts → 201 |
| Consultar | GET /admin/complexes → 200 | GET /admin/courts o GET /courts/:id → 200 |
| Actualizar | PUT /admin/complexes/:id → 200 | PUT /admin/courts/:id → 200 |
| Baja | DELETE /admin/complexes/:id → 204 | PATCH /admin/courts/:id/toggle → 200 |

La baja es lógica en ambos casos: `is_active=false`. En canchas se usa toggle, que invierte el estado; no es DELETE ni debe ejecutarse dos veces para dar de baja. En complejos DELETE tampoco borra físicamente. Esto preserva registros y referencias históricas.

Códigos: 200 éxito; 201 creación; 204 éxito sin cuerpo; 400 entrada inválida; 401 falta autenticación; 403 falta permiso; 404 recurso inexistente; 409 conflicto; 500 error inesperado. No todos se probaron en EC4.

## 3. Los 17 escenarios: memoriza esta tabla

| ID | Tipo | Acción | Qué verificamos |
|---|---|---|---|
| CO-01 | HP | Crear Complejo Norte, Av. América, 70000001 | 201, datos y activo |
| CO-02 | HP | Crear Complejo Sur, Av. Petrolera, 70000002 | 201, datos y activo |
| CO-03 | UP | Crear con nombre vacío | 400 y ausencia de alta parcial |
| CO-04 | HP | Cambiar nombre a Complejo Central | 200, mismo ID, demás datos conservados |
| CO-05 | HP | Cambiar ubicación a Av. Blanco Galindo | Nueva ubicación, nombre conservado |
| CO-06 | UP | Actualizar nombre a vacío | 400, nombre original conservado |
| CO-07 | HP | Consultar listado administrativo | 200, registro identificado por ID y datos correctos |
| CO-08 | HP | Dar de baja complejo activo | 204, registro inactivo |
| CA-01 | HP | Crear Cancha Norte, Futsal, 100 Bs/h | 201, activa y asociada al complejo |
| CA-02 | HP | Crear Cancha Sur, Padel, 150 Bs/h | 201, activa y asociada al complejo |
| CA-03 | UP | Crear cancha con tarifa 0 | 400, mensaje de tarifa positiva, sin alta |
| CA-04 | HP | Renombrar a Cancha Principal | 200, conserva complejo |
| CA-05 | HP | Cambiar tarifa 100 → 120 | 200, nueva tarifa persistida |
| CA-06 | UP | Cambiar tarifa 100 → 0 | 400, conserva 100 |
| CA-07 | HP | Consultar listado administrativo | 200, complejo, tipo Futsal y tarifa 100 |
| CA-08 | HP | Cambiar estado una vez | 200, queda inactiva |
| PR-01 | HP | Reserva, anticipo, validación, saldo, anulación | Estados y montos correctos de la misma reserva |

Cada tabla: 3 altas (2 HP + 1 UP), 3 actualizaciones (2 HP + 1 UP), 1 consulta y 1 baja. Total 8 por tabla. Global: 6+6+1=13 HP; 2+2=4 UP; 17 escenarios.

## 4. Proceso principal PR-01

| Paso | Actor | Acción | Estado / dinero esperado |
|---|---|---|---|
| 1 | Cliente | Consulta disponibilidad y selecciona una hora a 100 Bs | Dos slots contiguos disponibles |
| 2 | Cliente | Crea reserva | TEMPORAL; pagado 0, pendiente 100 |
| 3 | Cliente | Envía comprobante del anticipo | Pendiente de validación; saldo aún 100 |
| 4 | Secretaría | Valida anticipo | CONFIRMED; pagado 25, pendiente 75 |
| 5 | Secretaría | Cobra saldo en efectivo | Pagado 100, pendiente 0 |
| 6 | Cliente | Solicita anulación | CANCELLED, misma reserva |

El anticipo del caso es 25 Bs (25 % de 100). Presentar comprobante no equivale a validar dinero. La prueba guarda reservationId y paymentId para operar sobre los mismos registros. No demuestra devolución de dinero ni todas las reglas posibles de cancelación.

### Rutas del flujo (prefijo /api/v1)

1. GET `/courts/:id` y `/courts/:id/availability?date=...`
2. POST `/reservations` (courtId, date, startTime, endTime).
3. GET `/reservations/:id/balance`.
4. POST `/payments/:reservationId/receipt` (receiptImageUrl, PNG data URI en la prueba).
5. GET `/payments/:id/status` y saldo.
6. POST `/secretary/payments/:id/validate` y consulta de saldo.
7. POST `/secretary/reservations/:id/final-payment` (amount: 75, paymentMethod: EFECTIVO), saldo y detalle.
8. POST `/reservations/:id/cancel` (razón), GET `/reservations/:id/status` y saldo.

Roles: ADMIN gestiona complejos/canchas; CLIENTE reserva y presenta comprobante; SECRETARIA o ADMIN pueden validar y cobrar. El caso usa cliente y secretaría. El DTO de pago final exige monto positivo, finito, hasta dos decimales; acepta EFECTIVO, QR, CASH (transformado a EFECTIVO).

## 5. Demostración en vivo: comandos

### Antes de exponer

Abre la raíz real del repositorio en tu equipo. La raíz es la carpeta que contiene `frontend/` y `backend/`. Usa únicamente Supabase de pruebas autorizado, no producción. Confirma dependencias instaladas, `.env` del backend, cuentas demo de los tres roles y que el puerto elegido esté libre. No muestres contraseñas ni claves en pantalla.

### Preparación y ejecución contra Supabase de pruebas

Desde la raíz, terminal 1 (backend, puerto 3104 usado en la ejecución documentada):

```bash
cd backend/Back-CanchasDeportivas
npm ci                 # solo si faltan dependencias o cambió el lockfile
npm run build
PORT=3104 node dist/main.js
```

El arranque anterior es una variante simplificada del arranque instrumentado documentado más abajo. Terminal 2, desde la raíz:

```bash
cd frontend/Front-CanchasDeportivas
npm ci                 # solo si faltan dependencias o cambió el lockfile
```

Edita el archivo local `frontend/Front-CanchasDeportivas/.env.e2e` y completa `EC4_ADMIN_EMAIL`, `EC4_ADMIN_PASSWORD`, `EC4_CLIENTE_EMAIL`, `EC4_CLIENTE_PASSWORD`, `EC4_SECRETARIA_EMAIL` y `EC4_SECRETARIA_PASSWORD`. Usa las cuentas existentes de prueba; `.env.e2e.example` muestra los nombres. No sustituyas un `.env.e2e` existente ni publiques credenciales. La configuración EC4 carga ese archivo automáticamente. Las variables exportadas tienen prioridad sobre el archivo. Después:

```bash
export E2E_RUN=true
export E2E_API_URL=http://127.0.0.1:3104/api/v1
npm run test:ec4
```

Resultado histórico: 17 aprobados, 0 fallidos, 0 omitidos, 0 flaky, 93,136 segundos aproximadamente. Una ejecución nueva puede tardar distinto o fallar por configuración; no prometas que dará exactamente el mismo resultado.

### Filtrar escenarios

El script genera los escenarios BDD y reenvía los argumentos a Playwright. Los filtros siguientes se comprobaron con `--list` en este proyecto. Ejecutarlos sin `--list` requiere el backend y las cuentas de prueba configuradas.

```bash
npm run test:ec4 -- --list
npm run test:ec4 -- --grep 'CO-0[1-8]'
npm run test:ec4 -- --grep 'CA-0[1-8]'
npm run test:ec4 -- --grep 'PR-01'
npm run test:ec4 -- --grep 'CO-03|CO-06|CA-03|CA-06'
npm run test:ec4 -- --grep 'CO-03'
npm run test:ec4 -- --grep 'CA-06'
npm run test:ec4 -- --grep 'CO-08|CA-08'
```

| Pedido del docente | Filtro | Escenarios seleccionados |
|---|---|---|
| Todas las pruebas | sin filtro | 17 |
| Solo complejos | CO-0[1-8] | 8 |
| Solo canchas | CA-0[1-8] | 8 |
| Proceso principal | PR-01 | 1 |
| Negativas | CO-03\|CO-06\|CA-03\|CA-06 | 4 |
| Altas | CO-0[1-3]\|CA-0[1-3] | 6 |
| Actualizaciones | CO-0[4-6]\|CA-0[4-6] | 6 |
| Consultas | CO-07\|CA-07 | 2 |
| Bajas | CO-08\|CA-08 | 2 |

Ejemplo para altas: `npm run test:ec4 -- --grep 'CO-0[1-3]|CA-0[1-3]'`. No uses `--grep @unhappy-path` para las cuatro negativas sin verificar etiquetas: el feature de complejos sí contiene esa etiqueta, pero el de canchas copiado en el informe no.

### Dónde está cada prueba

Las rutas son relativas a la raíz del proyecto. Los archivos `.feature` contienen los escenarios Gherkin y los archivos `.steps.ts` implementan sus pasos. CO-01/CO-02 y CA-01/CA-02 son filas de un esquema compartido.

| Pruebas | Escenario Gherkin | Implementación |
|---|---|---|
| CO-01 a CO-08: complejos | [complejos.feature](../frontend/Front-CanchasDeportivas/ec4/features/complejos.feature) | [complejos.steps.ts](../frontend/Front-CanchasDeportivas/ec4/steps/complejos.steps.ts) |
| CA-01 a CA-08: canchas | [canchas.feature](../frontend/Front-CanchasDeportivas/ec4/features/canchas.feature) | [canchas.steps.ts](../frontend/Front-CanchasDeportivas/ec4/steps/canchas.steps.ts) |
| PR-01: reserva, pago y anulación | [reserva.feature](../frontend/Front-CanchasDeportivas/ec4/features/reserva.feature) | [reserva.steps.ts](../frontend/Front-CanchasDeportivas/ec4/steps/reserva.steps.ts) |

La preparación de datos y sesiones está en [fixtures.ts](../frontend/Front-CanchasDeportivas/ec4/fixtures.ts) y [session.ts](../frontend/Front-CanchasDeportivas/ec4/support/session.ts); la configuración está en [playwright.config.ts](../frontend/Front-CanchasDeportivas/ec4/playwright.config.ts). Playwright genera archivos ejecutables en `frontend/Front-CanchasDeportivas/ec4/.generated/`: modifica los `.feature` y `.steps.ts` originales, no los archivos generados.

### Ver la ejecución en tiempo real

Con el backend iniciado, las cuentas configuradas y desde `frontend/Front-CanchasDeportivas`, el comando habitual muestra en la terminal cada escenario conforme termina:

```bash
npm run test:ec4 -- --grep 'CO-0[1-8]'
```

Para abrir la interfaz interactiva de Playwright, seleccionar escenarios y ejecutarlos desde la ventana:

```bash
npm run test:ec4 -- --ui
```

También puedes abrir la interfaz con un filtro inicial: `npm run test:ec4 -- --ui --grep 'PR-01'`. La interfaz necesita una sesión gráfica disponible; las pruebas siguen necesitando el backend y las credenciales. Ejecutarlas puede crear o modificar datos en el entorno de prueba.

**Qué se verá:** estos escenarios usan peticiones HTTP a la API y no controlan la interfaz Angular. Playwright permite observar escenarios, pasos y resultados, pero no mostrará clics ni navegación por las pantallas de SportReserva. Para observar pantallas existen las pruebas de interfaz de EC3 (`e2e/`), que tienen configuración y requisitos propios y no equivalen a los 17 escenarios EC4.

Para examinar un escenario paso a paso con Playwright Inspector:

```bash
npm run test:ec4 -- --debug --grep 'CO-03'
```

Este comando pausa la ejecución para depurar y requiere una sesión gráfica. Para revisar el resultado después de ejecutar, usa `npm run test:ec4:report`; no es una visualización en vivo.

### Mostrar código y reportes

Desde frontend/Front-CanchasDeportivas:

```bash
find ec4 -name '*.feature'
ls ec4/steps
cat ec4/steps/complejos.steps.ts
cat ec4/steps/canchas.steps.ts
cat ec4/steps/reserva.steps.ts
cat ec4/fixtures.ts
```

Para abrir el reporte HTML archivado, desde la raíz del repositorio (si conservas el directorio original):

```bash
xdg-open informe-ec4-insumos/evidencias-supabase-ec4-2026-12-01/playwright-html/index.html
xdg-open informe-ec4-insumos/evidencias-supabase-ec4-2026-12-01/coverage-html/index.html
```

Para el reporte de la última ejecución EC4, desde frontend: `npm run test:ec4:report`. Cada ejecución vuelve a generar `ec4/artifacts/html` y `ec4/artifacts/results.json`, por lo que debes guardar una copia si deseas conservarlos. El ZIP entregado contiene capturas, no el HTML completo. Mostrar una captura histórica no equivale a ejecutar una prueba en vivo.

### Reproducir cobertura del backend

La cobertura no se obtiene simplemente ejecutando Playwright: debemos instrumentar el proceso NestJS que recibe las peticiones. El informe documenta V8 y c8 10.1.3. Para no mezclar corridas ni sobrescribir evidencias, usa directorios nuevos. Ejemplo adaptado de los comandos del informe:

Terminal 1, desde la raíz:

```bash
cd backend/Back-CanchasDeportivas
npm run build
mkdir -p /tmp/sportreserva-ec4-defensa-v8
# Usa otro directorio vacío si ya existe una ejecución anterior.
NODE_V8_COVERAGE=/tmp/sportreserva-ec4-defensa-v8 PORT=3104 node -e 'process.on("SIGTERM", () => { require("node:v8").takeCoverage(); process.exit(0); }); require("./dist/main.js");'
```

Terminal 2: configura variables y ejecuta `npm run test:ec4` como antes. Para generar reportes separados puedes establecer `PLAYWRIGHT_HTML_OUTPUT_DIR`, `PLAYWRIGHT_HTML_OPEN=never` y `PLAYWRIGHT_JSON_OUTPUT_FILE` con rutas nuevas (variables usadas en la corrida documentada).

Cuando termine la suite, identifica el PID del backend instrumentado (por ejemplo, `ps -eo pid,args | grep '[n]ode -e'`), verifica que sea el proceso correcto y envíale `kill -TERM PID` desde otra terminal. Sustituye PID por su número real; no detengas otro servidor. El manejador guarda cobertura antes de salir.

Desde backend/Back-CanchasDeportivas:

```bash
npx --yes c8@10.1.3 report \
  --temp-directory /tmp/sportreserva-ec4-defensa-v8 \
  --report-dir ../../coverage-ec4-defensa \
  --reporter=text-summary \
  --reporter=html \
  --reporter=json-summary \
  --all \
  --include='dist/**/*.js'
```

Abre `../../coverage-ec4-defensa/index.html`. Usa una carpeta temporal vacía y distinta para cada corrida. La opción `--all` incorpora archivos del alcance aunque no hayan sido ejecutados. `npx --yes` puede necesitar acceso a npm si c8 no está disponible localmente.

El comando de cobertura requiere c8 10.1.3 y acceso a npm si no está en caché. En la revisión actual no se pudo verificar de extremo a extremo porque faltan las credenciales EC4 y el entorno de ejecución restringe la apertura de puertos. No confundas este reporte con el histórico.

**Modo local:** `npm run test:ec4:local` no está listo para esta estructura: su configuración apunta a `../../back-canchas-deportivas/dist/main.js`, mientras el backend real está en `../../../backend/Back-CanchasDeportivas/dist/main.js` desde `ec4`. Además, requiere cuentas y datos compatibles; no reemplaza la prueba contra Supabase. Usa el procedimiento anterior.

### Si algo falla durante la defensa

| Síntoma | Qué revisar |
|---|---|
| Connection refused | Inicia el backend en otra terminal y comprueba que `E2E_API_URL` y `PORT` indiquen el mismo puerto. Para los comandos de esta guía ambos usan 3104. Si exportaste `E2E_API_URL` antes, ejecuta `unset E2E_API_URL` o actualízala: las variables de la terminal tienen prioridad sobre `.env.e2e`. |
| Falta EC4_ADMIN_EMAIL o similar | Completa las seis variables EC4 en `.env.e2e`; verifica que las cuentas tengan el rol correspondiente. |
| 401 | JWT, cuentas demo y credenciales. |
| 403 | Rol de la cuenta. |
| No tests found | Directorio, script, configuración BDD, títulos con --list. |
| Pruebas omitidas | E2E_RUN y condiciones de configuración. |
| 500 | Logs NestJS, conexión Supabase, migraciones, Storage. |
| Cobertura vacía | Instrumentación antes de iniciar backend, proceso detenido correctamente y ruta de datos V8. |

No cambies aserciones para forzar un aprobado. Si falla, explica la causa observada y muestra el reporte histórico como evidencia diferenciada.

## 6. Cobertura: cómo defender los porcentajes

| Métrica global | Cubiertas / total | Porcentaje |
|---|---|---|
| Líneas | 7185 / 11095 | 64,75 % |
| Sentencias | 7185 / 11095 | 64,75 % |
| Ramas | 425 / 629 | 67,56 % |
| Funciones | 361 / 623 | 57,94 % |

- Líneas: líneas ejecutadas.
- Sentencias: instrucciones ejecutadas.
- Ramas: alternativas de control ejecutadas (por ejemplo, aceptar o rechazar).
- Funciones: funciones invocadas.

| Módulo | Líneas | Ramas | Funciones |
|---|---:|---:|---:|
| Complejos | 80,35 % | 76,67 % | 70,00 % |
| Canchas | 69,58 % | 72,22 % | 58,93 % |
| Reservas | 62,83 % | 64,58 % | 57,14 % |
| Pagos | 69,13 % | 62,65 % | 65,67 % |

Los porcentajes de sentencias coinciden con líneas en este reporte, no necesariamente en cualquier proyecto. Los agregados por módulo provienen de los contadores del informe; las capturas individuales muestran archivos raíz específicos, no todos los archivos del módulo.

**¿Por qué 17/17 y solo 64,75 % de cobertura?** El primer número mide escenarios aprobados; el segundo mide código ejecutado. Son métricas distintas. Quedan rutas, funciones y condiciones no ejercitadas. Una cobertura alta tampoco garantiza que las aserciones sean correctas.

## 7. Banco de preguntas del docente

### Teoría

1. **¿Qué es BDD y por qué lo utilizaron?** Describe comportamiento verificable en lenguaje de negocio y lo conecta con pruebas automatizadas.
2. **¿Qué diferencia hay entre feature y step definition?** El feature especifica qué debe pasar; el step implementa cómo comprobarlo.
3. **¿Por qué Scenario Outline?** Reutiliza los mismos pasos con diferentes datos; cada fila de Examples genera un caso.
4. **¿Qué diferencia hay entre Given y Then?** Given prepara el estado inicial; Then verifica el resultado.
5. **¿Qué es una fixture?** Recursos y preparación reutilizables, como sesión autenticada y entidades de prueba.
6. **¿Qué es una prueba de integración?** Comprueba la colaboración entre componentes; aquí API NestJS y persistencia Supabase.
7. **¿Son pruebas de interfaz?** No. Usamos Playwright para peticiones HTTP y aserciones, no navegación Angular.
8. **¿Qué significa flaky?** Una prueba con resultados inconsistentes, por ejemplo que falla y pasa al reintentar; la corrida archivada no reportó flaky.
9. **¿Qué diferencia hay entre un escenario negativo y una prueba fallida?** El negativo pasa cuando el sistema rechaza como se esperaba.

### Tablas y validaciones

10. **¿Cuáles son las dos tablas y su relación?** complexes y courts; 1:N por complex_id.
11. **¿Cuál es la PK de ambas?** id entero.
12. **¿Qué otras FK tiene courts?** court_type referencia court_types.code; también hay referencias de auditoría.
13. **¿Qué pasa si envío nombre vacío?** En los casos CO-03 y CO-06 se espera 400, sin alta parcial o sin modificar el nombre original.
14. **¿Qué pasa si envío precio cero?** CA-03 y CA-06 esperan 400; no se crea la cancha o se conserva la tarifa anterior.
15. **¿Cómo demuestran persistencia?** Realizan una consulta posterior a la operación y comparan el registro observado, no solo el código HTTP.
16. **¿Por qué no borrar físicamente?** Para conservar información histórica y referencias; las bajas cambian is_active.
17. **¿Qué diferencia hay entre las bajas?** Complejo DELETE 204; cancha PATCH toggle 200.
18. **¿Qué pasa si ejecuto toggle dos veces?** Invierte el estado dos veces, por lo que puede reactivar la cancha. El escenario lo ejecuta una sola vez.
19. **¿Qué diferencia hay entre DTO y constraint?** DTO valida entrada de la API; constraint protege integridad en la BD. No son equivalentes.
20. **¿Cómo evitan confundir datos de pruebas con datos existentes?** Preparan fixtures, guardan IDs y usan valores exclusivos (por ejemplo randomUUID en CO-03); hay mecanismos de limpieza documentados. No afirmamos que la BD queda idéntica en todos los casos.
21. **¿Probaron una FK inexistente o todos los tipos inválidos?** No forman parte de los 17 escenarios documentados; serían pruebas adicionales.
22. **¿Por qué CO-01 y CO-02 son dos pruebas si comparten código?** Son dos filas de Examples y dos ejecuciones con datos distintos.

### Proceso principal

23. **¿Cuál es el proceso principal?** PR-01: disponibilidad, reserva, comprobante, validación, cobro del saldo y anulación.
24. **¿Por qué el saldo sigue en 100 después del comprobante?** Aún no está validado; no se contabiliza como pago confirmado.
25. **¿Cuánto paga de anticipo y saldo?** 25 y 75 Bs, total 100.
26. **¿Cuándo queda confirmada?** Al validar secretaría el anticipo.
27. **¿Cómo comprueban que se trata de la misma reserva?** Guardan su ID y lo reutilizan en consultas y operaciones.
28. **¿Qué roles intervienen?** Cliente y secretaría; administración prepara/gestiona recursos.
29. **¿Cancelada significa reembolso?** No. PR-01 verifica CANCELLED; no prueba devolución.
30. **¿Probaron doble reserva, comprobante falso o pago insuficiente?** No en esta suite; son ampliaciones útiles.
31. **¿Qué tablas participan?** Principalmente users, courts, reservations y payments; horarios, incidencias y eventos forman parte del modelo relacionado, sin afirmar que se verificó cada tabla directamente.

### Ejecución y cobertura

32. **¿Cómo ejecutan todo?** Desde frontend, con backend y variables configuradas: npm run test:ec4.
33. **¿Cómo ejecutan solo el proceso principal?** Probar filtro --grep PR-01 según sección 5.
34. **¿Cómo muestran los negativos?** Filtrar los cuatro IDs y abrir sus detalles en el reporte.
35. **¿Qué resultados obtuvieron?** 17/17, 93,136 s, 0 fallidos, omitidos y flaky, el 1 de diciembre de 2026.
36. **¿Usaron mocks?** La ejecución instrumentada documentada utilizó Supabase de pruebas y no repositorios en memoria ni Storage simulado.
37. **¿Qué herramienta mide cobertura?** V8 recopila ejecución del backend; c8 genera los reportes.
38. **¿Por qué no tienen 100 %?** La suite tiene alcance delimitado; no cubre todas las funciones y ramas.
39. **¿Qué mejorarían?** Casos de autorización, límites de campos, FK inválidas, concurrencia de reservas, pagos rechazados, cancelaciones y pruebas de interfaz. Son propuestas, no resultados ya realizados.
40. **¿Dónde está la evidencia?** Reporte HTML archivado de Playwright, JSON de resultados y reporte c8; el ZIP contiene capturas recuperadas de esos reportes.

## 8. Simulacro práctico

Practica sin leer las respuestas: (1) explica BDD en 30 segundos; (2) dibuja complexes 1:N courts y relaciona reservations/payments; (3) abre CO-03 y señala Given, When, Then y la consulta posterior; (4) ejecuta solo CA-06 y explica por qué pasa; (5) ejecuta PR-01 y narra cada saldo; (6) compara DELETE con PATCH toggle; (7) muestra los porcentajes de cobertura y explica por qué no equivalen a 100 % de calidad; (8) ejecuta toda la suite.

### Plan rápido de repaso (60 minutos)

- 10 min: conceptos y arquitectura.
- 15 min: tablas, endpoints y 16 escenarios CRUD.
- 10 min: PR-01 y montos.
- 20 min: preparar terminales, comprobar filtros y ejecutar pruebas.
- 5 min: cobertura y limitaciones.

### Chuleta final

BDD → Gherkin → Step Definitions → Playwright → API NestJS → Supabase. 8 complejos + 8 canchas + 1 reserva = 17. Negativos: CO-03, CO-06, CA-03, CA-06. Nombre vacío y tarifa cero. Baja lógica: DELETE 204 vs PATCH toggle 200. Reserva: 100 → comprobante pendiente 100 → validación 25/75 → pago 100/0 → CANCELLED. Cobertura: líneas/sentencias 64,75 %, ramas 67,56 %, funciones 57,94 %.

## Fuentes y límites de esta guía

- Informe_EC4_SportReserva_Final.docx, secciones 2–9: arquitectura, escenarios Gherkin, código de steps, ejecución y cobertura.
- Texto pegado(3).txt: esquema SQL de Supabase.
- evidencias-informe-ec4.zip, README.md: procedencia y alcance de las capturas archivadas.

Los conceptos generales, preguntas de simulacro y recomendaciones de ampliación son material didáctico. Los filtros CLI y comandos auxiliares indicados como variantes no fueron ejecutados aquí: no se dispone del repositorio, package.json ni entorno Supabase activo. Verifícalos en tu máquina antes de exponer. No se realizó una nueva corrida de pruebas.
