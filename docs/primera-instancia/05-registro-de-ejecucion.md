# Registro de ejecución UI de primera instancia

**Estado al 7 de diciembre: 35 casos aprobados (3 reservas y 32 de Complejos), de 62 diseñados. Quedan pendientes las 27 pruebas de Canchas.** Mantener una fila por ID. Quien ejecute el caso completa observado, estado y ruta de la evidencia. Ostin contrasta esos datos con el reporte de la misma corrida y los utiliza para elaborar su propia tabla del informe.

**Datos de la corrida:** fecha y hora de Bolivia, versión del frontend y del backend, entorno, navegador, comando y ruta al reporte archivado. Para una reprueba, conservar el intento anterior y la nueva referencia en la misma fila o en un historial adjunto. Marcar «Aprobado» si el resultado observado coincide con el esperado, incluso cuando el sistema rechaza correctamente una entrada. Usar «Fallido» si difieren, «Bloqueado» si falta una precondición y «Omitido» si el corredor lo saltó.

## Cómo completar una fila después de ejecutar

1. Busca el ID en el reporte de Playwright y localiza su fila más abajo. Comprueba que el comando ejecutó el caso que pretendías y que la fecha y los commits corresponden a esa corrida.
2. En **Observado**, escribe el hecho que viste en pantalla. Para CA-U-05, por ejemplo, indica qué aviso viste al intentar guardar el cero y cuánto mostraba la fila de la cancha después de recargar. Escribe los valores reales, incluso si difieren de la matriz.
3. En **Estado**, registra la clasificación que corresponda. Un caso diseñado cuya ejecución aún no se ha iniciado permanece «Pendiente». Si falló un paso, indica cuál y conserva el primer intento al añadir una reprueba.
4. En **Evidencia / corrida**, enlaza el adjunto o la entrada del reporte de ese mismo ID. Mateo entrega la identificación de la corrida conjunta. Ostin utiliza la misma referencia al preparar el PDF.

## Mateo · Reserva

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| PR-H-01 | Total 50 Bs, anticipo 12,50 y saldo tras aprobar 37,50. Saldo cero antes de anular y reserva cancelada. | Reserva CB2BF7F3. Se aprobó el anticipo de 12,50 Bs, se cobró 37,50 Bs en efectivo y el saldo llegó a 0 Bs antes de la anulación. | Aprobado | [Saldo cero](evidencias-mateo/reporte/data/9b3fe0dcc72d7c7052ecb40af939343b4cd7bba2.png) · [Anulación](evidencias-mateo/reporte/data/0c6614b3ae08c220d4c45e23137210d96e3bbf4b.png) |
| PR-H-02 | Total 100 Bs, anticipo 25 y saldo tras aprobar 75. Saldo cero antes de anular y reserva cancelada. | Reserva 494EEB81. Se aprobó el anticipo de 25 Bs, se cobró 75 Bs en efectivo y el saldo llegó a 0 Bs antes de la anulación. | Aprobado | [Saldo cero](evidencias-mateo/reporte/data/87b1150226a4f803c37e77e8b1fc2beaf773d17f.png) · [Anulación](evidencias-mateo/reporte/data/17111e63432eb3d4d42db51865f5997a633514e5.png) |
| PR-H-03 | Total 150 Bs, anticipo 37,50 y saldo tras aprobar 112,50. Saldo cero antes de anular y reserva cancelada. | Reserva 148F8948. Se aprobó el anticipo de 37,50 Bs, se cobró 112,50 Bs en efectivo y el saldo llegó a 0 Bs antes de la anulación. | Aprobado | [Saldo cero](evidencias-mateo/reporte/data/b13dc0c169341677bef54c1563586c0eb6319c50.png) · [Anulación](evidencias-mateo/reporte/data/226fdfc415ddf50d053ab2db272c860754b9e52f.png) |

Los importes de la matriz se expresan en bolivianos. En todos los casos, comprobar el estado esperado sobre la misma reserva o el mismo registro preparado. Las combinaciones completas de los CRUD se encuentran en las [matrices por ID](04-matrices-pairwise.md).

## Marcelo · Crear un complejo

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CO-I-01 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-01.png) |
| CO-I-02 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-02.png) |
| CO-I-03 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-03.png) |
| CO-I-04 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-04.png) |
| CO-I-05 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-05.png) |
| CO-I-06 | Alta visible con datos de la fila. | Alta correcta. ID creado: 1 | Aprobado | [Captura](evidencias-marcelo/CO-I-06.png) |
| CO-I-07 | Alta visible con datos de la fila. | Alta correcta. ID creado: 2 | Aprobado | [Captura](evidencias-marcelo/CO-I-07.png) |
| CO-I-08 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-08.png) |
| CO-I-09 | Alta visible con datos de la fila. | Alta correcta. ID creado: 3 | Aprobado | [Captura](evidencias-marcelo/CO-I-09.png) |
| CO-I-10 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-10.png) |
| CO-I-11 | Alta visible con datos de la fila. | Alta correcta. ID creado: 4 | Aprobado | [Captura](evidencias-marcelo/CO-I-11.png) |
| CO-I-12 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-12.png) |
| CO-I-13 | Alta visible con datos de la fila. | Alta correcta. ID creado: 5 | Aprobado | [Captura](evidencias-marcelo/CO-I-13.png) |
| CO-I-14 | Alta visible con datos de la fila. | Alta correcta. ID creado: 6 | Aprobado | [Captura](evidencias-marcelo/CO-I-14.png) |
| CO-I-15 | Rechazo visible y ninguna alta nueva. | Rechazo visible. No se creó ningún complejo. | Aprobado | [Captura](evidencias-marcelo/CO-I-15.png) |

## Marcelo · Editar un complejo

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CO-U-01 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 7 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-01.png) |
| CO-U-02 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 8 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-02.png) |
| CO-U-03 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 9 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-03.png) |
| CO-U-04 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 10 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-04.png) |
| CO-U-05 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 11 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-05.png) |
| CO-U-06 | Mismo complejo con los tres valores de la fila. | Edición persistida en el mismo ID 12 | Aprobado | [Captura](evidencias-marcelo/CO-U-06.png) |
| CO-U-07 | Mismo complejo con los tres valores de la fila. | Edición persistida en el mismo ID 13 | Aprobado | [Captura](evidencias-marcelo/CO-U-07.png) |
| CO-U-08 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 14 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-08.png) |
| CO-U-09 | Mismo complejo con los tres valores de la fila. | Edición persistida en el mismo ID 15 | Aprobado | [Captura](evidencias-marcelo/CO-U-09.png) |
| CO-U-10 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 16 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-10.png) |
| CO-U-11 | Mismo complejo con los tres valores de la fila. | Edición persistida en el mismo ID 17 | Aprobado | [Captura](evidencias-marcelo/CO-U-11.png) |
| CO-U-12 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 18 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-12.png) |
| CO-U-13 | Mismo complejo con los tres valores de la fila. | Edición persistida en el mismo ID 19 | Aprobado | [Captura](evidencias-marcelo/CO-U-13.png) |
| CO-U-14 | Mismo complejo con los tres valores de la fila. | Edición persistida en el mismo ID 20 | Aprobado | [Captura](evidencias-marcelo/CO-U-14.png) |
| CO-U-15 | Rechazo y conservación de los tres valores originales. | Edición rechazada. ID 21 conserva sus datos. | Aprobado | [Captura](evidencias-marcelo/CO-U-15.png) |

## Marcelo · Consulta y baja

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CO-S-01 | Tarjeta del complejo con nombre, ubicación, contacto y estado ACTIVO. | Complejo 22 consultado en estado ACTIVO. | Aprobado | [Captura](evidencias-marcelo/CO-S-01.png) |
| CO-D-01 | El mismo complejo queda INACTIVO tras recargar. | Baja lógica correcta. ID 23 INACTIVO. | Aprobado | [Captura](evidencias-marcelo/CO-D-01.png) |

## Robert · Crear una cancha

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CA-I-01 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |
| CA-I-02 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |
| CA-I-03 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |
| CA-I-04 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-05 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-06 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-07 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |
| CA-I-08 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-09 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-10 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-11 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |
| CA-I-12 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-13 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-14 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |
| CA-I-15 | Alta visible con datos de la fila. | — | Pendiente | — |
| CA-I-16 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |
| CA-I-17 | Rechazo visible y ninguna alta nueva. | — | Pendiente | — |

## Robert · Ajustar la tarifa de una cancha

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CA-U-01 | Rechazo y conservación de 80 Bs/h. | — | Pendiente | — |
| CA-U-02 | Misma cancha con tarifa de 1 Bs/h. | — | Pendiente | — |
| CA-U-03 | Misma cancha con tarifa de 2 Bs/h. | — | Pendiente | — |
| CA-U-04 | Misma cancha con tarifa de 120 Bs/h. | — | Pendiente | — |
| CA-U-05 | Rechazo y conservación de 150 Bs/h. | — | Pendiente | — |
| CA-U-06 | Misma cancha con tarifa de 1 Bs/h. | — | Pendiente | — |
| CA-U-07 | Misma cancha con tarifa de 2 Bs/h. | — | Pendiente | — |
| CA-U-08 | Misma cancha con tarifa de 120 Bs/h. | — | Pendiente | — |

## Robert · Consulta y baja

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CA-S-01 | Fila de cancha con nombre, deporte, tarifa y estado ACTIVA. | — | Pendiente | — |
| CA-D-01 | La misma cancha queda INACTIVA tras recargar. | — | Pendiente | — |
