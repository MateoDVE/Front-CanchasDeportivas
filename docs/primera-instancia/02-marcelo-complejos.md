# Marcelo · CRUD de Complejos

## 1. Qué te corresponde

Tu entrega cubre 32 casos de interfaz. Trabaja con Mateo para usar la misma sesión administrativa, convención de IDs y configuración de Playwright. Tus cuatro operaciones se implementan en los archivos propuestos `features/complejos.feature`, `steps/complejos.steps.ts` y `pages/complejos.page.ts` dentro de la suite de primera instancia.

## 2. Qué necesitas antes de empezar

Usa una cuenta de administrador del entorno que indique Mateo. Prepara un complejo exclusivo para las pruebas de edición, consulta y baja. Para probar el alta, empieza con un conjunto identificable de tarjetas y registra sus nombres, ubicaciones y contactos. Asegúrate de que puedes volver al listado después de cerrar el formulario. Revisa el [formulario y los controles del panel](../../src/app/pages/admin/admin-dashboard.html) y el [ejemplo previo de navegación al alta](../../e2e/helpers/altas.ts).

**Referencias de implementación.** [Formulario y tarjetas de administración](../../src/app/pages/admin/admin-dashboard.html) · [Validación y guardado del formulario](../../src/app/pages/admin/admin-dashboard.ts) · [Gherkin anterior](../../ec4/features/complejos.feature).

## 3. Qué hacer paso a paso

1. **Da de alta un complejo manualmente en el entorno de pruebas.** Localiza «Complejos & Canchas», el botón «+ Nuevo Complejo», los tres campos y la tarjeta que aparece al guardar. Anota cómo reconocer tu tarjeta cuando haya varias.
2. **Crea el archivo Gherkin.** Lleva los dos esquemas de la matriz y los dos escenarios de consulta y baja a `complejos.feature`. Conserva los IDs y el resultado esperado de cada ejemplo.
3. **Escribe el Page Object.** Encapsula abrir el listado, abrir el formulario, escribir los tres campos, pulsar «Guardar complejo», localizar la tarjeta y leer sus datos. Para editar y deshabilitar, pulsa el botón dentro de la tarjeta elegida.
4. **Conecta los pasos en TypeScript.** En Dado prepara el registro y guarda los tres valores originales. En Cuando convierte los códigos del ejemplo en texto y llama al Page Object. En Entonces compara la tarjeta tras recargar. Para un rechazo comprueba también la causa visible y el estado posterior.
5. **Amplía la ejecución.** Empieza con un éxito y un rechazo de edición. Después recorre las dos matrices y los dos Happy Paths de consulta y baja. Cada escenario prepara sus datos aunque se ejecute solo.

### Datos y controles para Insert y Update

**Insert (CO-I-01 a CO-I-15).** Abrir «+ Nuevo Complejo». Completar nombre, ubicación y contacto. Pulsar «Guardar complejo» y comprobar los tres datos en la tarjeta que acaba de aparecer. Si la UI lo rechaza, conservar la validación visible y comprobar que el conjunto de tarjetas coincide con el anterior.

**Update (CO-U-01 a CO-U-15).** Preparar un complejo con datos originales conocidos. Guardar su identidad, abrir «Editar» en su propia tarjeta y reemplazar los tres campos con los de la fila. Si se acepta, recargar y comprobar los nuevos datos en el mismo registro. Si se rechaza, reabrir el registro original y comparar los tres valores iniciales. Aislar el registro cuando el nombre cambie para evitar que el localizador anterior deje de identificarlo.

| Control | Clases y límites elegidos | Qué revisar |
|---|---|---|
| Nombre | Vacío, un carácter, nombre habitual, 100 caracteres | Obligatorio. Verificar la longitud efectiva del campo. |
| Dirección / Ubicación | Vacío, un carácter, dirección habitual, 255 caracteres | El listado la muestra debajo del nombre. |
| Información de contacto | Vacío, un carácter, contacto habitual, 255 caracteres | El campo es texto. El teléfono es uno de los valores representativos. |

Los escenarios Gherkin y los datos de cada fila están en la [matriz Pairwise](04-matrices-pairwise.md). En cada step, traduce los códigos de la tabla mediante el diccionario común, opera los controles visibles y compara el resultado después de volver al listado. El título de cada ejemplo debe incluir su ID para localizarlo en el reporte de Playwright.

### Gherkin para Select y Delete

```gherkin
# language: es
Característica: Consulta y baja de complejos
  Escenario: CO-S-01 Consultar un complejo
    Dado que existe un complejo de prueba con datos conocidos
    Cuando el administrador abre Complejos & Canchas y localiza la tarjeta del complejo
    Entonces su tarjeta muestra el nombre, la ubicación, el contacto y el estado ACTIVO preparados

  Escenario: CO-D-01 Dar de baja un complejo
    Dado que existe un complejo de prueba en estado activo
    Cuando el administrador pulsa Deshabilitar en la tarjeta del complejo
    Y confirma Cambiar estado del complejo una sola vez
    Entonces la misma tarjeta muestra INACTIVO después de recargar el listado
```

## 4. Ejemplo guiado

**CO-U-08 comprueba una edición rechazada por ubicación vacía.** Prepara, por ejemplo, «Complejo Base», «Calle Norte 10», «70000009». Comprueba esos tres valores en su tarjeta antes de pulsar «Editar». La fila contiene `Central | vacío | Tel`: escribe «Complejo Central», borra la ubicación y escribe «70000001». Pulsa «Guardar complejo» y registra el mensaje o el bloqueo concreto del formulario. Cierra el diálogo, recarga y abre la tarjeta original. Debes encontrar «Complejo Base», «Calle Norte 10» y «70000009». Si cualquiera cambió, registra un fallo aunque haya aparecido un aviso.

Como contraparte válida, CO-I-06 usa el nombre «N», la dirección «Av. del Sur 245» y un contacto formado por 255 letras C. Verifica la longitud efectiva del contacto y su persistencia en la tarjeta. Deja los datos de cada prueba aislados para que repetir el nombre «N» no altere la comparación.

## 5. Cómo comprobar tu trabajo

Debes poder localizar 15 altas, 15 ediciones, una consulta y una baja en el reporte. En CO-S-01 compara los tres campos de la tarjeta. En CO-D-01 parte de ACTIVO, confirma el cambio una vez y vuelve a consultar INACTIVO. Si una edición válida cambia el nombre, busca la tarjeta por sus nuevos datos dentro del conjunto aislado. Si la edición se rechaza, utiliza la identidad y los valores originales.

Los comandos de esta guía se ejecutan desde la raíz de `FrontCanchasDeportivas`, después de que Mateo publique la configuración de `ui-bdd/`, el entorno de prueba esté levantado y se hayan generado los tests desde los features. Ante un cambio de Gherkin, volver a generar antes de ejecutar.

Un alta individual:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CO-I-06
```

Una edición individual:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CO-U-08
```

La consulta:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CO-S-01
```

La baja:

```powershell
npx.cmd playwright test -c ui-bdd/playwright.config.ts --grep CO-D-01
```

## 6. Qué entregar y a quién

- Enlace al commit con el feature, los steps y el Page Object. Señalar el método exacto que ejecuta la acción y la aserción que evalúa el resultado.
- Filas de tu bloque en el [registro de ejecución](05-registro-de-ejecucion.md). Escribir el resultado observado, el estado, la evidencia y la corrida. Para un rechazo esperado, registrar la causa y el estado posterior.
- Captura legible de un alta válida, una edición rechazada y una baja lógica, más reporte o adjunto identificable para cada otro ID. Incluir un fallo y su reprueba cuando hayan ocurrido.
- Una explicación de cómo se eligieron las clases y límites y una dificultad que realmente apareció durante el trabajo.

**A Mateo:** entrega el cambio de código integrado y los IDs de tu bloque para que los contraste durante la corrida conjunta. Si tu ejecución individual y la conjunta difieren, conserva ambos resultados y sus versiones.

## 7. Qué explicar en la defensa

Abrir un caso CO-U con ubicación vacía, mostrar dónde falla el guardado y cómo se conserva el complejo original. Explicar por qué una aparición de un mensaje por sí sola dejaría la persistencia sin comprobar.
