# Mateo · Proceso principal e integración

## 1. Qué te corresponde

Tu bloque entrega tres reservas que atraviesan el mismo recorrido completo con datos diferentes. Implementa también la configuración BDD de navegador que compartirán Marcelo y Robert. El punto de partida es [PR-01 de EC4](../../ec4/features/reserva.feature). Puedes reutilizar la selección de horarios y la carga del comprobante de [EC3](../../e2e/helpers/app.ts) y la navegación del [tablero de secretaría](../../e2e/helpers/pagos.ts).

## 2. Qué necesitas antes de empezar

- **Entradas del sistema.** Identifica un cliente, una secretaria y un administrador de prueba. Verifica que el frontend abre, que cada rol entra a su pantalla y que el frontend apunta al backend de pruebas acordado.
- **Datos.** Prepara una cancha activa, tarifa de 100 Bs/h, disponibilidad para los tres horarios, un QR y un comprobante que acepte la pantalla. Anota la fecha operativa. El fixture debe poder repetir cada caso independientemente.
- **Punto de partida.** Revisa [cómo EC4 registra el Gherkin](../../ec4/playwright.config.ts), [cómo EC3 abre el navegador](../../playwright.config.ts) y [cómo selecciona los bloques y envía el comprobante](../../e2e/helpers/app.ts). Estas tres referencias cumplen funciones diferentes.

## 3. Qué hacer paso a paso

1. **Habilita la base del equipo.** En la carpeta propuesta `ui-bdd/`, conecta los features en español con los steps y los fixtures. La URL de navegación debe abrir Angular. Configura un reporte que permita abrir los adjuntos de cada caso.
2. **Comparte el primer acceso.** Entrega a Marcelo y Robert la forma de entrar como administrador, dónde registrar sus archivos y el comando de generación. Pídeles que abran «Complejos & Canchas» en el mismo entorno mientras tú completas Reservas.
3. **Prepara las dos sesiones de reserva.** Usa un contexto del navegador para el cliente y otro para secretaría. Conserva entre los pasos el código de la reserva creada y la fecha seleccionada.
4. **Automatiza primero PR-H-02.** Escribe el esquema que aparece abajo y enlaza cada acción con el Page Object de la pantalla correspondiente. Comprueba las transiciones sobre el mismo registro. Después incorpora las otras dos filas.
5. **Integra los tres dominios.** Al recibir los CRUD, genera la suite otra vez, revisa IDs duplicados o ausentes y repite los casos fallidos después de identificar su causa. Conserva los intentos por separado.

### Datos y Gherkin de las tres reservas

Preparar una cancha activa a **100 Bs/h**, con bloques consecutivos de 30 minutos en las franjas indicadas, un QR y un comprobante de prueba válido. Usar una fecha futura habilitada, calculada en America/La_Paz. Seleccionar esa misma fecha en el tablero de secretaría. Preparar contextos de navegador distintos para cliente y secretaría. Conservar el identificador o código visible de cada reserva.

```gherkin
# language: es
Característica: Reserva, pago y anulación de una cancha
  Esquema del escenario: <id> Completar la reserva entre <inicio> y <fin>
    Dado que hay una cancha disponible a 100 Bs por hora
    Cuando el cliente reserva desde "<inicio>" hasta "<fin>"
    Entonces ve el bloqueo temporal con un total de <total> Bs
    Cuando envía el comprobante del anticipo desde la pantalla de pago
    Entonces su reserva aparece en validación
    Cuando secretaría aprueba ese comprobante en la bandeja de anticipos
    Entonces la reserva está confirmada con anticipo de <anticipo> Bs y saldo de <saldo> Bs
    Cuando secretaría registra el cobro del saldo de <saldo> Bs en efectivo
    Entonces el cliente ve un saldo pendiente de 0 Bs para esa reserva
    Cuando secretaría registra la anulación solicitada con un motivo
    Entonces el cliente encuentra esa misma reserva cancelada en su historial

    Ejemplos:
      | id      | inicio | fin   | total | anticipo | saldo |
      | PR-H-01 | 09:00  | 09:30 | 50    | 12.50    | 37.50 |
      | PR-H-02 | 10:00  | 11:00 | 100   | 25.00    | 75.00 |
      | PR-H-03 | 14:00  | 15:30 | 150   | 37.50    | 112.50 |
```

El total resulta de multiplicar tarifa por horas reservadas. El anticipo equivale al 25 % y el saldo tras su aprobación es el 75 %. Por ejemplo, PR-H-03 utiliza tres bloques, cuesta 150 Bs y deja 112,50 Bs por cobrar. Un comprobante presentado aún necesita validación. Capturar el saldo cero **antes de anular** y evitar la acción «Ingreso», porque esta cambia el estado del turno. Para los importes con centavos, usar parámetros decimales en los steps y comparar el importe que presenta la UI con el valor esperado de la fila.

### Implementación por pantalla

| Paso | Page Object propuesto | Acción y comprobación que debes implementar |
|---|---|---|
| Elegir y reservar | CanchaDetallePage | En el detalle, seleccionar fecha y bloques contiguos, confirmar la reserva y registrar el código visible. Comparar horario y total con la fila. |
| Enviar comprobante | PagoPage y MisReservasPage | Adjuntar la imagen y enviarla durante el bloqueo. Localizar la misma tarjeta y comprobar «En validación». |
| Aprobar anticipo | SecretariaPage | Abrir la bandeja de anticipos, localizar el comprobante por los datos de la reserva, pulsar «Aprobar» y completar la confirmación que muestre la pantalla. Comprobar «Confirmada» y el saldo de la fila. |
| Cobrar saldo | SecretariaPage | En el turno de la cancha y fecha correctas, pulsar «Cobrar Saldo», elegir efectivo y «Registrar Cobro». Volver al detalle o tarjeta del cliente y comprobar el saldo cero. |
| Anular | SecretariaPage y MisReservasPage | En el turno pagado, pulsar «Cancelar», escribir el motivo y «Confirmar Cancelación». En el historial del cliente buscar el mismo código y comprobar «Cancelada». |

La pantalla de Mis reservas muestra código, estado, horario, precio total, anticipo requerido y saldo. Para atribuir la aprobación de dinero, conservar también el cambio de estado y la reducción del saldo. El importe rotulado «Anticipo (25%)» por sí solo indica cuánto correspondía pagar. [Vista del cliente](../../src/app/pages/my-reservations/my-reservations.html) · [Acciones de secretaría](../../src/app/pages/secretary/secretary-dashboard.html)

## 4. Ejemplo guiado

**PR-H-02, de 10:00 a 11:00.** El cliente elige dos bloques consecutivos y reserva. Anota el código, la cancha y la fecha. Comprueba que el total mostrado sea 100 Bs. Adjunta el comprobante y verifica «En validación». En la otra sesión, aprueba ese anticipo y vuelve a comprobar el estado del cliente. Debe aparecer «Confirmada» y el saldo debe bajar a 75 Bs. En secretaría cobra esos 75 Bs en efectivo y comprueba que el cliente ve 0 Bs pendientes. Recién entonces registra el motivo de anulación y busca «Cancelada» en el historial del mismo código.

Si la bandeja no muestra el comprobante, compara cuenta, fecha y cancha en ambas sesiones. Si ves el importe «Anticipo (25%)» pero el saldo sigue en 100 Bs, revisa el estado antes de afirmar que el pago se validó. Guarda la pantalla exacta en la que se interrumpe el recorrido.

## 5. Cómo comprobar tu trabajo

1. Configurar la URL del frontend y la conexión del frontend al backend de pruebas. Registrar versiones de ambos, navegador, zona horaria y datos iniciales. Mantener los archivos de integración de EC4 separados de la nueva configuración UI.
2. Compartir la convención de IDs y preparar fixtures para los tres roles. Separar el registro preparado para cada test de los datos reales de los usuarios. Mantener fecha y horario comunes a las dos sesiones de una misma reserva.
3. Cuando exista la configuración propuesta, generar los tests y listar la suite antes de ejecutarla. Ejemplo de comandos desde la raíz de FrontCanchasDeportivas:

   ```powershell
   npx.cmd bddgen -c ui-bdd/playwright.config.ts
   npx.cmd playwright test -c ui-bdd/playwright.config.ts --list
   ```

   Para repetir una sola entrada:

   ```powershell
   npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep PR-H-02
   ```

   Para la corrida del equipo:

   ```powershell
   npx.cmd playwright test -c ui-bdd/playwright.config.ts
   ```

   Estas rutas son propuestas para la nueva suite. Entregar a Ostin los comandos efectivamente usados, el reporte archivado y los commits de esa corrida.
4. Revisar que el listado contenga los 62 IDs diseñados si se mantiene este modelo. Guardar una evidencia por ID y una secuencia de capturas del mismo código de reserva que muestre anticipo aprobado, saldo cero y anulación. Si un caso falla, guardar primer intento y reprueba por separado.

Los comandos de esta guía se ejecutan desde la raíz de `FrontCanchasDeportivas`, después de que Mateo publique la configuración de `ui-bdd/`, el entorno de prueba esté levantado y se hayan generado los tests desde los features. Ante un cambio de Gherkin, volver a generar antes de ejecutar.

Para repetir PR-H-01:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep PR-H-01
```

Para repetir PR-H-03:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep PR-H-03
```

## 6. Qué entregar y a quién

**A Marcelo y Robert al inicio:** publica la ruta de la configuración, los requisitos del entorno y cómo usar la sesión administrativa. **A Ostin al cierre:** entrega las tres filas del [registro](05-registro-de-ejecucion.md), el enlace al commit con el feature, sus steps y los Page Objects, los códigos de reserva utilizados y las evidencias de cada transición. Añade el reporte del equipo y los commits de frontend y backend con los que se ejecutó. Indica cuántos IDs se descubrieron, cuántos se ejecutaron y cuáles requieren seguimiento.

## 7. Qué explicar en la defensa

Mostrar PR-H-03 y explicar cómo se obtuvo 112,50 Bs, por qué «En validación» es distinto de «Confirmada» y cómo se sabe que secretaría cobró y anuló la misma reserva.
