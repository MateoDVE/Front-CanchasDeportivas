# Robert · CRUD de Canchas

## 1. Qué te corresponde

Tu entrega cubre 27 casos de interfaz. Trabaja con Mateo para usar la misma sesión administrativa, convención de IDs y configuración de Playwright. Tus cuatro operaciones se implementan en los archivos propuestos `features/canchas.feature`, `steps/canchas.steps.ts` y `pages/canchas.page.ts` dentro de la suite de primera instancia.

## 2. Qué necesitas antes de empezar

Usa la sesión administrativa que comparta Mateo. Prepara dos complejos activos y reconocibles (Norte y Sur), una cancha exclusiva para edición y un PNG válido de prueba. Verifica que tienes acceso a «Complejos & Canchas», que los dos complejos figuran en el selector y que la fila de tu cancha muestra tarifa y estado. Para la baja prepara una cancha activa aunque se ejecute el caso por separado.

**Referencias de implementación.** [Tabla, modal de alta y ajuste de precio](../../src/app/pages/admin/admin-dashboard.html) · [Validación, confirmación y baja lógica](../../src/app/pages/admin/admin-dashboard.ts) · [Control de portada](../../src/app/components/court-cover/court-cover.ts) · [Escenarios previos](../../ec4/features/canchas.feature).

## 3. Qué hacer paso a paso

1. **Recorre las dos pantallas de modificación.** Abre «+ Nueva Cancha» para ver complejo, nombre, deporte, tarifa y portada. Luego localiza una cancha existente y abre «Ajustar Precio» desde su fila. Observa qué datos permite cambiar cada diálogo.
2. **Prepara el feature.** Copia los esquemas de las matrices de Canchas y agrega consulta y baja. Respeta el ID y los valores de cada fila para que el reporte se pueda comparar con la matriz.
3. **Escribe el Page Object.** Encapsula la selección de complejo/deporte, la escritura de nombre/tarifa, la carga opcional de portada, la lectura de una fila y la confirmación de precio o estado. Identifica la cancha antes de pulsar uno de los botones repetidos de la tabla.
4. **Implementa cada step.** El Dado prepara un registro y conserva su tarifa anterior cuando corresponda. El Cuando opera el formulario. El Entonces vuelve al listado, localiza la cancha y verifica el dato resultante. Para portada usa el archivo de prueba y comprueba que la imagen se muestra en el alta válida.
5. **Ejecuta todos los ejemplos.** Empieza por un alta con imagen y una edición con cero. Después cubre el resto, incluida la baja lógica. Coordina con Marcelo el uso de datos para que una baja de complejo no afecte las canchas de tu corrida.

### Datos y controles para Insert y Update

**Insert (CA-I-01 a CA-I-17).** Preparar dos complejos activos y diferenciables. Abrir «+ Nueva Cancha», seleccionar el complejo y el deporte, completar nombre y tarifa y preparar la portada indicada. Conservar el contexto del complejo seleccionado. En alta válida, comprobar nombre, tipo, tarifa y estado en la fila y la imagen cuando se adjuntó. En rechazo, comprobar la causa y la ausencia de un registro nuevo.

**Update (CA-U-01 a CA-U-08).** Preparar una cancha con la tarifa previa de la matriz y abrir «Ajustar Precio» desde su fila. Escribir la nueva tarifa y pulsar «Guardar Precio». Cuando el precio sea válido, confirmar «Actualizar precio». Para cero, el componente presenta «Ingresa un precio por hora válido.» y la tarifa anterior debe conservarse tras recargar. Cada caso empieza con el importe original indicado en su propia fila.

| Atributo | Decisión para el diseño |
|---|---|
| Complejo y deporte | Usar opciones reales del desplegable. Los complejos Norte y Sur deben existir en el entorno de prueba. El código Padel corresponde a la opción visible «Pádel». |
| Nombre | En el alta, el campo visible admite 30 caracteres. Comprobar el límite en la UI aunque el contrato del servidor admita más. |
| Tarifa | Usar Bs por hora. El modelo incluye el cero como rechazo, 1 y 2 como valores próximos al límite inferior declarado en el control y valores ordinarios. |
| Portada | En altas, combinar sin imagen y con un PNG válido. La edición seleccionada para esta instancia es «Ajustar Precio». La tabla administrativa también ofrece «Editar portada» como acción aparte. |

El caso anterior CA-04 cambia el nombre por API. La tabla administrativa ofrece ajuste de precio, portada y cambio de estado. Para la edición evaluada, usar el diálogo de precio que sí puede operar el usuario.

Los escenarios Gherkin y los datos de cada fila están en la [matriz Pairwise](04-matrices-pairwise.md). En cada step, traduce los códigos de la tabla mediante el diccionario común, opera los controles visibles y compara el resultado después de volver al listado. El título de cada ejemplo debe incluir su ID para localizarlo en el reporte de Playwright.

### Gherkin para Select y Delete

```gherkin
# language: es
Característica: Consulta y baja de canchas
  Escenario: CA-S-01 Consultar una cancha
    Dado que existe una cancha de prueba con datos conocidos
    Cuando el administrador abre Complejos & Canchas y localiza la fila de la cancha
    Entonces su fila muestra el nombre, el deporte, la tarifa por hora y el estado ACTIVA preparados

  Escenario: CA-D-01 Dar de baja una cancha
    Dado que existe una cancha de prueba en estado activo
    Cuando el administrador pulsa Deshabilitar en la fila de la cancha
    Y confirma Cambiar estado de la cancha una sola vez
    Entonces la misma fila muestra INACTIVA después de recargar el listado
```

## 4. Ejemplo guiado

**CA-U-05 comprueba que un intento de cobrar 0 Bs/h conserva los 150 Bs/h originales.** Localiza la cancha preparada y comprueba los 150 Bs/h de su fila. Pulsa «Ajustar Precio», cambia el importe a 0 y pulsa «Guardar Precio». El resultado esperado es el aviso «Ingresa un precio por hora válido.». Captura el aviso, cierra el diálogo, recarga el listado y vuelve a leer la misma cancha. Debe seguir en 150 Bs/h. Si la prueba solo mira el aviso, todavía falta demostrar qué tarifa quedó guardada.

**CA-I-05 prueba el alta con portada.** Selecciona Norte, escribe «Cancha Sur», elige Futsal, introduce 100 Bs y adjunta el PNG. Tras guardar, localiza la nueva fila y comprueba nombre, Futsal, tarifa, estado ACTIVA e imagen. Conserva también evidencia de la selección de Norte porque la tabla administrativa muestra el nombre de la cancha y no tiene una columna de complejo.

## 5. Cómo comprobar tu trabajo

Tu reporte debe identificar 17 altas, 8 ajustes de tarifa, una consulta y una baja. En CA-S-01 compara nombre, deporte, importe y estado de la misma fila. En CA-D-01 muestra ACTIVA antes y, después de deshabilitar y recargar, INACTIVA. Para una tarifa válida, recuerda completar la confirmación «Actualizar precio» antes de buscar el nuevo importe.

Los comandos de esta guía se ejecutan desde la raíz de `FrontCanchasDeportivas`, después de que Mateo publique la configuración de `ui-bdd/`, el entorno de prueba esté levantado y se hayan generado los tests desde los features. Ante un cambio de Gherkin, volver a generar antes de ejecutar.

Un alta individual:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CA-I-05
```

Una edición individual:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CA-U-05
```

La consulta:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CA-S-01
```

La baja:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CA-D-01
```

## 6. Qué entregar y a quién

- Enlace al commit con el feature, los steps y el Page Object. Señalar el método exacto que ejecuta la acción y la aserción que evalúa el resultado.
- Filas de tu bloque en el [registro de ejecución](05-registro-de-ejecucion.md). Escribir el resultado observado, el estado, la evidencia y la corrida. Para un rechazo esperado, registrar la causa y el estado posterior.
- Captura legible de un alta válida, una edición rechazada y una baja lógica, más reporte o adjunto identificable para cada otro ID. Incluir un fallo y su reprueba cuando hayan ocurrido.
- Una explicación de cómo se eligieron las clases y límites y una dificultad que realmente apareció durante el trabajo.

**A Mateo:** entrega el cambio de código integrado y los IDs de tu bloque para que los contraste durante la corrida conjunta. Si tu ejecución individual y la conjunta difieren, conserva ambos resultados y sus versiones.

## 7. Qué explicar en la defensa

Mostrar la combinación de tarifa anterior 150 y nueva 0. Explicar cuál era el dato de contexto, cuál se escribió y qué control demuestra que el intento rechazado conservó los 150 Bs.
