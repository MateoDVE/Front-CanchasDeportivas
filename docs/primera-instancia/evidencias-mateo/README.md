# Entrega de Mateo para Ostin

**Tres reservas ejecutadas y aprobadas.** La corrida local en Chromium comenzó el 05/12/2026 a las 19:16:56 (hora de Bolivia). Duró 38,3 segundos, con tres aprobadas, cero fallidas, cero omitidas y cero reintentos. Angular y Nest se ejecutaron localmente, con cuentas de demostración y repositorios en memoria. La fecha de reserva preparada fue 2026-12-07. Los identificadores completos y las duraciones individuales están en el [resultado conjunto](resultado-conjunto.json). El [reporte de Playwright](reporte/index.html) permite abrir los pasos y las imágenes del mismo intento.

## Resultados de los tres ejemplos

| Caso | Código visible | Horario | Total (Bs) | Anticipo aprobado (Bs) | Efectivo cobrado (Bs) | Saldo antes de anular (Bs) | Estado final |
|---|---|---|---:|---:|---:|---:|---|
| PR-H-01 | CB2BF7F3 | 09:00–09:30 | 50 | 12,50 | 37,50 | 0 | Cancelada |
| PR-H-02 | 494EEB81 | 10:00–11:00 | 100 | 25 | 75 | 0 | Cancelada |
| PR-H-03 | 148F8948 | 14:00–15:30 | 150 | 37,50 | 112,50 | 0 | Cancelada |

## Evidencia por transición

Cada fila sigue el mismo código a través de las pantallas reales. La captura del detalle muestra también la fecha y la cancha. Los importes del cobro se verifican en el formulario de secretaría y el saldo cero en la cuenta del cliente.

| Caso | Estado inicial | Comprobante enviado | Detalle pendiente | Anticipo aprobado | Antes de anular | Historial final |
|---|---|---|---|---|---|---|
| PR-H-01 | [Bloqueo](reporte/data/f6056ec1d7719833a530170e07d514a2a071c0c1.png) | [En validación](reporte/data/f5b43384e7a9706e7095d0d8462ac7202fe80d76.png) | [Detalle](reporte/data/8874463ed9023b7788e7f854fcb99d034bad21eb.png) | [Confirmada](reporte/data/aa20e362020fb7c1371a6671bb77b46194e492b4.png) | [Saldo cero](reporte/data/9b3fe0dcc72d7c7052ecb40af939343b4cd7bba2.png) | [Cancelada](reporte/data/0c6614b3ae08c220d4c45e23137210d96e3bbf4b.png) |
| PR-H-02 | [Bloqueo](reporte/data/a3a890763e58390019c49b9c009cf877eb30b39e.png) | [En validación](reporte/data/911c442b86eee8e7a394a27bab5dffb62343eb9b.png) | [Detalle](reporte/data/8b5e38e6630c30998a2d8e9d985f71973beaa761.png) | [Confirmada](reporte/data/5d73c5df3e35abc0ba979d2835e7cda77c1931ed.png) | [Saldo cero](reporte/data/87b1150226a4f803c37e77e8b1fc2beaf773d17f.png) | [Cancelada](reporte/data/17111e63432eb3d4d42db51865f5997a633514e5.png) |
| PR-H-03 | [Bloqueo](reporte/data/00fa5a345277e78805d7a32d7b8abd6e3d25731c.png) | [En validación](reporte/data/8f13b7520c2edf62477051311706e8f605c4c156.png) | [Detalle](reporte/data/396104d94470a4f44cb5b38f71823bd675500fd2.png) | [Confirmada](reporte/data/d87d01cddb2d91add608d4f071f8b40e91d12d71.png) | [Saldo cero](reporte/data/b13dc0c169341677bef54c1563586c0eb6319c50.png) | [Cancelada](reporte/data/226fdfc415ddf50d053ab2db272c860754b9e52f.png) |

## Arquitectura y código para las secciones 5 y 6

La [captura de los archivos y de un fragmento real de los steps](estructura-pom.png) reproduce el listado de Git de la revisión c1f6b02. El [feature](../../../ui-bdd/features/reserva.feature) define un esquema con tres entradas. Las [definiciones de pasos](../../../ui-bdd/steps/reserva.steps.ts) lo enlazan con estas operaciones:

| Paso evaluado | Implementación que puede mostrar Ostin | Qué se comprueba |
|---|---|---|
| Reserva de bloques | [CanchaDetallePage](../../../ui-bdd/pages/cancha-detalle.page.ts), métodos `abrir` y `reservar` | La cancha tiene la tarifa acordada, el cliente elige las dos horas y llega a la pantalla de pago. |
| Envío del comprobante | [PagoPage](../../../ui-bdd/pages/pago.page.ts), método `enviarComprobante` | Hay bloqueo activo y QR. El navegador adjunta el PNG y espera la confirmación del envío. |
| Estado, importes e identidad | [MisReservasPage](../../../ui-bdd/pages/mis-reservas.page.ts), métodos `abrir`, `verificarImporte` y `comprobarDetalle` | Se compara el identificador completo de la tarjeta entre transiciones y el código de la vista de detalle. |
| Aprobación, cobro y baja | [SecretariaPage](../../../ui-bdd/pages/secretaria.page.ts), métodos `aprobar`, `cobrar` y `anular` | La secretaria opera sobre la cancha, fecha y turno de la reserva, confirma el pago y registra el motivo de anulación. El cliente ve el resultado. |

Las [fixtures](../../../ui-bdd/fixtures.ts) inician sesiones separadas y preparan un complejo, un QR sintético, una cancha y un horario por escenario. Las acciones de reserva, comprobante, aprobación, cobro y anulación se realizaron mediante la interfaz. La [guía de Mateo](../01-mateo-reservas.md) reúne los comandos individuales y los requisitos para repetir la prueba.

## Interpretación del saldo y primeros intentos

En PR-H-02 la tarjeta temporal mostraba 75 Bs para una reserva de 100 Bs antes de validar el anticipo. El primer intento esperaba 100 Bs en ese campo. En PR-H-01 también se intentó comprobar 50 Bs en el rótulo «Saldo pendiente al llegar» de una reserva de media hora. El código de la entidad calcula en esa fase el saldo previsto después del anticipo. Se corrigió la expectativa del test: durante el bloqueo se comprueban el total y la cotización del saldo al llegar. Después del envío se comprueba «En validación» y se abre el detalle visible. La aprobación se demuestra por la acción de secretaría y el cambio a «Confirmada». El cobro final se demuestra al comprobar el saldo cero antes de anular. La aplicación permaneció en la misma versión funcional. [Diagnóstico de PR-H-02](PR-H-02-primer-intento.md) · [Diagnóstico de PR-H-01](PR-H-01-primer-intento.md)

## Reproducción y versiones

- Frontend y suite de pruebas: `c1f6b0234ddec1a23d274eabc9ad1616d2ebbfe1`. Backend: `3e78d94bcaa4958bd98ceb26d05a1bdfa36bdf37`.
- Cada caso también se ejecutó por separado con el filtro de su ID. [PR-H-01](PR-H-01-individual.json) · [PR-H-02](PR-H-02-individual.json) · [PR-H-03](PR-H-03-individual.json).
- La corrida conjunta se hizo con `npm.cmd run test:ui-bdd`. Para abrir la copia archivada con los adjuntos desde la raíz del frontend, ejecutar `npx.cmd playwright show-report docs/primera-instancia/evidencias-mateo/reporte`.
- Los 59 casos de Complejos y Canchas corresponden a los otros dos bloques técnicos. El [registro de ejecución del equipo](../05-registro-de-ejecucion.md) conserva su estado.
