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

Corrida de Robert (`07/12/2026 a las 18:28:21`, Google Chrome, FE `fea862f`, BE `3e78d94`, comando `npm run test:ui:robert`, reporte archivado en `evidencias-robert/reporte/`). Nota sobre reprueba: `CA-I-04`, `CA-I-08` y `CA-I-10` fallaron en el primer intento sobre `4c6495d` por comparar `"Pádel"` contra `"Padel"` en la tabla ([diagnóstico](evidencias-robert/CA-I-04-primer-intento.md)) y aprobaron en la reprueba sobre `fea862f`.

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CA-I-01 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «Nombre y complejo son requeridos para la cancha.». Listado sin altas nuevas (0 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/3151184814157a2957393ce86be2929a7497c8c1.png) · [Rechazo](evidencias-robert/reporte/data/17cb29a350738decb5044b04b169fb12f25b9f3d.png) · [Sin alta](evidencias-robert/reporte/data/f9c38259e3e2050a74e0065c961ce82f8a33b4e4.png) |
| CA-I-02 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «El precio por hora debe ser mayor a 0». Listado sin altas nuevas (0 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/473773ab4201a7b6a6c0143a9e483f51a61bc895.png) · [Rechazo](evidencias-robert/reporte/data/58441043215e4258d94bec1db0f37b94a670a26b.png) · [Sin alta](evidencias-robert/reporte/data/f9c38259e3e2050a74e0065c961ce82f8a33b4e4.png) |
| CA-I-03 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «Nombre y complejo son requeridos para la cancha.». Listado sin altas nuevas (0 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/ae050e8e44c8cf3e5f0fe293d3dc570bd578d014.png) · [Rechazo](evidencias-robert/reporte/data/1c1e36ac28a94d6f45532921d7b9227a604a64cb.png) · [Sin alta](evidencias-robert/reporte/data/f9c38259e3e2050a74e0065c961ce82f8a33b4e4.png) |
| CA-I-04 | Alta visible con datos de la fila. | Alta visible: ID 1 en Complejo Sur, nombre «N», Padel, Bs 100/hr, ACTIVA, sin portada. (reprueba tras ajuste de etiqueta de tabla) | Aprobado | [Formulario](evidencias-robert/reporte/data/6544754a82185ec742802270f07e7e86a0317997.png) · [Fila](evidencias-robert/reporte/data/1bd09bb5538182899d92246ce3ff16af4a050643.png) · [Listado](evidencias-robert/reporte/data/0e29b7ad192bab9259f59e34522133af61c8f4c2.png) |
| CA-I-05 | Alta visible con datos de la fila. | Alta visible: ID 2 en Complejo Norte, nombre «Cancha Sur», Futsal, Bs 100/hr, ACTIVA, con portada. | Aprobado | [Formulario](evidencias-robert/reporte/data/ce4f907f953cd4fed5a2c655cf67df571abe7f32.png) · [Fila](evidencias-robert/reporte/data/7b2c31cf2b3ea5096d81b127d9fb67ed04ce753b.png) · [Listado](evidencias-robert/reporte/data/2d809d514dc28d246131297b175589261b8dc93b.png) |
| CA-I-06 | Alta visible con datos de la fila. | Alta visible: ID 3 en Complejo Norte, nombre «NNNNNNNNNNNNNNNNNNNNNNNNNNNNNN», Wally, Bs 2/hr, ACTIVA, sin portada. | Aprobado | [Formulario](evidencias-robert/reporte/data/50a8393f6f1e8b799b95e7fda3c19054f704703a.png) · [Fila](evidencias-robert/reporte/data/f4c7c0ef07b12f85b709416e6428b4ea80c708c0.png) · [Listado](evidencias-robert/reporte/data/cd9f49f8299264e3fe933bac9930fbbb50516868.png) |
| CA-I-07 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «El precio por hora debe ser mayor a 0». Listado sin altas nuevas (3 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/5fb18ea584ee01ea91b62e9b2b0b44a774f40d70.png) · [Rechazo](evidencias-robert/reporte/data/cfc8fea921148bc3a57d544cbb67c03ce8bf0ffc.png) · [Sin alta](evidencias-robert/reporte/data/cd9f49f8299264e3fe933bac9930fbbb50516868.png) |
| CA-I-08 | Alta visible con datos de la fila. | Alta visible: ID 4 en Complejo Sur, nombre «NNNNNNNNNNNNNNNNNNNNNNNNNNNNNN», Padel, Bs 1/hr, ACTIVA, con portada. (reprueba tras ajuste de etiqueta de tabla) | Aprobado | [Formulario](evidencias-robert/reporte/data/8947674116c8fb6ad587827f0a4c1d188aedf326.png) · [Fila](evidencias-robert/reporte/data/586a49efbc2a794269994a1ad9423588b009944d.png) · [Listado](evidencias-robert/reporte/data/d625ea26da125b1106cccc503b59382edd82f641.png) |
| CA-I-09 | Alta visible con datos de la fila. | Alta visible: ID 5 en Complejo Norte, nombre «N», Racket, Bs 1/hr, ACTIVA, sin portada. | Aprobado | [Formulario](evidencias-robert/reporte/data/450a470346aad15be20db766caf2c02821d4a8c9.png) · [Fila](evidencias-robert/reporte/data/04dd0ca43bbe791c9e640ade30b25d14a067fd5c.png) · [Listado](evidencias-robert/reporte/data/0fc233b2b51a9afb02d35dff7d799c4a767d6fce.png) |
| CA-I-10 | Alta visible con datos de la fila. | Alta visible: ID 6 en Complejo Norte, nombre «Cancha Sur», Padel, Bs 2/hr, ACTIVA, sin portada. (reprueba tras ajuste de etiqueta de tabla) | Aprobado | [Formulario](evidencias-robert/reporte/data/376b77960b7c42c5a807b1a4f99ff8eec81e8eb7.png) · [Fila](evidencias-robert/reporte/data/e7fdd20cf44edc71609776d55766d1f36e71caad.png) · [Listado](evidencias-robert/reporte/data/9f3011df07be544fba061a762fd120bc39b7a4b6.png) |
| CA-I-11 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «Nombre y complejo son requeridos para la cancha.». Listado sin altas nuevas (6 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/62160e93f3ebebc8a2fc2eb00c84d557af418be3.png) · [Rechazo](evidencias-robert/reporte/data/fb605022bce5478c81ded61883e0461fb5ab39dc.png) · [Sin alta](evidencias-robert/reporte/data/9f3011df07be544fba061a762fd120bc39b7a4b6.png) |
| CA-I-12 | Alta visible con datos de la fila. | Alta visible: ID 7 en Complejo Sur, nombre «N», Futsal, Bs 2/hr, ACTIVA, sin portada. | Aprobado | [Formulario](evidencias-robert/reporte/data/a7dbed85b29d5e1cc00bb564514ec5b8f8dddbf7.png) · [Fila](evidencias-robert/reporte/data/341711e909d3c2c9f4b339e5b84dc90a1cfb0286.png) · [Listado](evidencias-robert/reporte/data/0836e95c4612ac491a834feab5f411e81daa3847.png) |
| CA-I-13 | Alta visible con datos de la fila. | Alta visible: ID 8 en Complejo Norte, nombre «Cancha Sur», Wally, Bs 1/hr, ACTIVA, sin portada. | Aprobado | [Formulario](evidencias-robert/reporte/data/e2428819042af00a1fe4db0aedc2102d289a6b64.png) · [Fila](evidencias-robert/reporte/data/0764011a1fb5416159209504333814bf1a819f39.png) · [Listado](evidencias-robert/reporte/data/72173f9181bff1e9eb8b2c4ed895a6486e663adc.png) |
| CA-I-14 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «El precio por hora debe ser mayor a 0». Listado sin altas nuevas (8 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/bbc9cff374c5e4765ae57c24527c007a594ac9ff.png) · [Rechazo](evidencias-robert/reporte/data/049ff17e577cf250038cbcee6ecd43d1eb9f0294.png) · [Sin alta](evidencias-robert/reporte/data/72173f9181bff1e9eb8b2c4ed895a6486e663adc.png) |
| CA-I-15 | Alta visible con datos de la fila. | Alta visible: ID 9 en Complejo Norte, nombre «NNNNNNNNNNNNNNNNNNNNNNNNNNNNNN», Racket, Bs 100/hr, ACTIVA, sin portada. | Aprobado | [Formulario](evidencias-robert/reporte/data/bc7bcec72dc00461fa974f35adac846b8236c62b.png) · [Fila](evidencias-robert/reporte/data/b21be2bc6959e8e871807a5565fc1731a2fe3f4f.png) · [Listado](evidencias-robert/reporte/data/3ec4a5072985e9f416dcce9f9d7b4026c9fceec1.png) |
| CA-I-16 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «Nombre y complejo son requeridos para la cancha.». Listado sin altas nuevas (9 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/ac67677824f7bbbd28d1d14eead8f67a674f6f0e.png) · [Rechazo](evidencias-robert/reporte/data/f46ba8e647f174e89eb43870123aa37fa191bf0f.png) · [Sin alta](evidencias-robert/reporte/data/3ec4a5072985e9f416dcce9f9d7b4026c9fceec1.png) |
| CA-I-17 | Rechazo visible y ninguna alta nueva. | Rechazo visible: «El precio por hora debe ser mayor a 0». Listado sin altas nuevas (9 canchas). | Aprobado | [Formulario](evidencias-robert/reporte/data/751d985f204c38f6e237eb9b0fc69d25b363e07a.png) · [Rechazo](evidencias-robert/reporte/data/00f8caeddaf984addbbe8cfe0a5e48166cd4d439.png) · [Sin alta](evidencias-robert/reporte/data/3ec4a5072985e9f416dcce9f9d7b4026c9fceec1.png) |

## Robert · Ajustar la tarifa de una cancha

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CA-U-01 | Rechazo y conservación de 80 Bs/h. | Aviso «Ingresa un precio por hora válido.». Tras recargar, ID 10 sigue en Bs 80/hr. | Aprobado | [Antes](evidencias-robert/reporte/data/185e6c0d5b246999106ca64409da0ec3c13d5d78.png) · [Aviso](evidencias-robert/reporte/data/3c21d987aa4f06f15eae1e41cee8f93e4e346150.png) · [Conservada](evidencias-robert/reporte/data/185e6c0d5b246999106ca64409da0ec3c13d5d78.png) |
| CA-U-02 | Misma cancha con tarifa de 1 Bs/h. | Misma cancha ID 11: Bs 80/hr → Bs 1/hr tras recargar. | Aprobado | [Antes](evidencias-robert/reporte/data/a3a1d71d8d6ebb13ce16aed9424a5b61bcf27080.png) · [Diálogo](evidencias-robert/reporte/data/42c395ecf1fa077155c162d0a5aba0a98c611280.png) · [Nueva](evidencias-robert/reporte/data/e33801eae4c0f769d56697e6a488a2118c2c51fb.png) |
| CA-U-03 | Misma cancha con tarifa de 2 Bs/h. | Misma cancha ID 12: Bs 80/hr → Bs 2/hr tras recargar. | Aprobado | [Antes](evidencias-robert/reporte/data/d9f92746cace837c0acef3a3407a455c5afa899b.png) · [Diálogo](evidencias-robert/reporte/data/1eee6f173b5120883da7990797c42c0eba20edbe.png) · [Nueva](evidencias-robert/reporte/data/5bb91c440e23f030169ab55cb1c8e726961d95de.png) |
| CA-U-04 | Misma cancha con tarifa de 120 Bs/h. | Misma cancha ID 13: Bs 80/hr → Bs 120/hr tras recargar. | Aprobado | [Antes](evidencias-robert/reporte/data/3f64050e0d70046687b8eac19581b87f61cd752e.png) · [Diálogo](evidencias-robert/reporte/data/1f3af0d331d15d50527a11fb1076ed09cba0adf7.png) · [Nueva](evidencias-robert/reporte/data/c395a2933c21b172ba71c347da610bed71cc0313.png) |
| CA-U-05 | Rechazo y conservación de 150 Bs/h. | Aviso «Ingresa un precio por hora válido.». Tras recargar, ID 14 sigue en Bs 150/hr. | Aprobado | [Antes](evidencias-robert/reporte/data/5245a6c87228a7fb928b7f67fb19d4a7465d05ab.png) · [Aviso](evidencias-robert/reporte/data/1faad570ddb99c85f9c475037c0f2c0b55950a13.png) · [Conservada](evidencias-robert/reporte/data/5245a6c87228a7fb928b7f67fb19d4a7465d05ab.png) |
| CA-U-06 | Misma cancha con tarifa de 1 Bs/h. | Misma cancha ID 15: Bs 150/hr → Bs 1/hr tras recargar. | Aprobado | [Antes](evidencias-robert/reporte/data/57b0f11cb0486f22535e2dc7500fa8a1cad90c7a.png) · [Diálogo](evidencias-robert/reporte/data/24c47a5c039653c11ea54ec0717afcac361c6f11.png) · [Nueva](evidencias-robert/reporte/data/31263ce3f2af3ed9bd9bd97285ca19a62859c478.png) |
| CA-U-07 | Misma cancha con tarifa de 2 Bs/h. | Misma cancha ID 16: Bs 150/hr → Bs 2/hr tras recargar. | Aprobado | [Antes](evidencias-robert/reporte/data/601ad4e0ed9541f658258d05e38622e5a3363fc8.png) · [Diálogo](evidencias-robert/reporte/data/36c16b26fd982161faa1f9393b3adf7ec1df6cc4.png) · [Nueva](evidencias-robert/reporte/data/2bab31a65b8f4c61eb034d8bf98d349d247a221b.png) |
| CA-U-08 | Misma cancha con tarifa de 120 Bs/h. | Misma cancha ID 17: Bs 150/hr → Bs 120/hr tras recargar. | Aprobado | [Antes](evidencias-robert/reporte/data/15b3cbf281861f42c209466b7595b74cd658e4d7.png) · [Diálogo](evidencias-robert/reporte/data/0bdb364b20aaadf152077c094a65b6fe27a103fd.png) · [Nueva](evidencias-robert/reporte/data/e7c9e547e5947f1411b3f51bd181a4aa4bacb5ef.png) |

## Robert · Consulta y baja

| ID | Esperado | Observado | Estado | Evidencia / corrida |
|---|---|---|---|---|
| CA-S-01 | Fila de cancha con nombre, deporte, tarifa y estado ACTIVA. | Fila ID 18: Cancha Robert b93c102b · Futsal · Bs 100.00/hr · ACTIVA. | Aprobado | [Fila consultada](evidencias-robert/reporte/data/769aaedf60fde799a06f81bdfbf3b89bd73e6f30.png) |
| CA-D-01 | La misma cancha queda INACTIVA tras recargar. | Baja lógica: ID 19 pasó de ACTIVA a INACTIVA tras recargar (el registro se conserva). | Aprobado | [Activa](evidencias-robert/reporte/data/ad0c1bdcb391b032db4c6eac72f7186bf3b5f412.png) · [Confirmación](evidencias-robert/reporte/data/3f0baea1369553c4c4c47f7ccec2fe3687012c0d.png) · [Inactiva](evidencias-robert/reporte/data/facbc096a3ac781d8a205686844813045bc9917f.png) |
