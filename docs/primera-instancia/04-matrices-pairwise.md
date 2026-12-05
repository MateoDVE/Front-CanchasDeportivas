# Matrices Pairwise de Complejos y Canchas

## Cómo usar una fila durante la implementación

1. **Elige el ID y la operación.** Por ejemplo, CO-U-08 pertenece a la edición de Complejos. Parte de un registro ya creado y guarda sus valores originales.
2. **Lee los códigos con el diccionario.** En CO-U-08, `Central` representa «Complejo Central», `vacío` implica limpiar el control de ubicación y `Tel` representa «70000001». Esos son los datos que entran al formulario.
3. **Busca la columna resultado.** El ejemplo espera `rechazado`. El step debe comprobar qué impidió guardar y que el registro conserve sus valores originales. Para un ejemplo `guardado`, debe volver a la pantalla de consulta y leer los valores actualizados.
4. **Conserva el ID en el título del escenario y en el reporte.** Cuando lo ejecutes, completa esa misma fila en el registro de ejecución. Si otro compañero busca CO-U-08, debe poder encontrar datos, código y evidencia de una misma edición.

## Modelo y cobertura comprobada

Cada fila de los cuatro esquemas es una ejecución independiente. Se enumeraron las combinaciones de los niveles de cada modelo y se excluyeron las que contienen dos entradas inválidas a la vez. Se seleccionó sucesivamente la combinación que cubría más pares pendientes hasta agotar los pares permitidos. Por ejemplo, nombre vacío y tarifa cero se prueban por separado para que el primer error no oculte el segundo. Los dos complejos activos del alta de Cancha representan referencias distintas que sí se pueden elegir en el desplegable.

| Operación | Factores | Filas | Pares cubiertos / permitidos |
|---|---|---:|---:|
| Crear un complejo | nombre, ubicacion, contacto | 15 | 45/45 |
| Editar un complejo | nombre, ubicacion, contacto | 15 | 45/45 |
| Crear una cancha | complejo, nombre, deporte, tarifa, portada | 17 | 99/99 |
| Ajustar la tarifa de una cancha | anterior, nueva | 8 | 8/8 |

El denominador cuenta pares de valores entre dos columnas distintas del modelo. La cobertura se refiere al diseño de datos. Cada combinación conserva su propia fila en el [registro de ejecución](05-registro-de-ejecucion.md). Las altas y las ediciones de Complejos usan las mismas combinaciones porque comparten controles, pero se ejecutan sobre estados iniciales diferentes.

## Diccionario para convertir los ejemplos en entradas de pantalla

| Código | Entrada que debe escribir o seleccionar el Page Object |
|---|---|
| vacío | Borrar todo el contenido del control. No escribir la palabra «vacío». |
| N1, U1, C1 | Escribir respectivamente N, U o C. Cada valor tiene un carácter. |
| N100, U255, C255, N30 | Escribir la letra inicial repetida la cantidad indicada. Verificar la longitud efectiva del control antes de guardar. |
| Central, AvSur, Tel | Escribir respectivamente «Complejo Central», «Av. del Sur 245» y «70000001». |
| CanchaSur | Escribir «Cancha Sur». Norte y Sur identifican los dos complejos preparados en el entorno. |
| Padel | Seleccionar la opción visible «Pádel». Futsal, Wally y Racket se muestran con esos mismos nombres. |
| ninguna, PNG | Dejar la portada vacía o seleccionar una imagen PNG de prueba válida. Comprobar la vista previa y esperar que termine la lectura antes de guardar. |

**Particiones y límites elegidos.** Para Complejo se combinan vacío, mínimo no vacío, texto habitual y máximo visible de los tres campos (100, 255 y 255 caracteres). Para Cancha se usa el máximo de 30 caracteres del formulario, los cuatro deportes disponibles, portada opcional y precios enteros de 0, 1, 2 y 100 Bs. El cero explora el rechazo, el 1 coincide con el mínimo declarado en el control y el 2 es su vecino superior entero. Al editar precio se combina el importe ya guardado (80 o 150 Bs) con el que se intenta guardar (0, 1, 2 o 120 Bs). **Solo el nuevo precio es editable en ese diálogo**. La tarifa previa es una precondición controlada que permite detectar si un rechazo altera el importe original. Este diseño deja fuera los decimales y el límite monetario superior.

**Preparación y repetición.** Reiniciar los datos de prueba entre ejemplos o usar contextos de datos aislados. Un sufijo de identificación alteraría los casos de un carácter o de longitud máxima. Identificar los registros mediante la fixture y una combinación visible de campos. Para nombres repetidos o vacíos, registrar el conjunto inicial de filas y comprobar la diferencia con el posterior. En las ediciones partir de valores distintos de los propuestos. Usar el ámbito de la tarjeta o fila para que un registro vecino no satisfaga la comprobación.

**Comprobaciones tras guardar.** En altas aceptadas, volver al listado y verificar los campos que este expone. En bajas y ediciones, recargar y localizar el mismo registro. Si hay rechazo, capturar la causa visible, cerrar el formulario y comprobar la ausencia de un alta o la conservación de los valores previos. En las altas de cancha el listado administrativo muestra nombre, deporte, tarifa y estado. Para respaldar el complejo elegido, conservar también la selección del formulario y consultar la cancha en el catálogo de ese complejo si está disponible en el entorno.

## Esquemas de escenario y tablas de ejemplos

Son diseños Gherkin para que Marcelo y Robert los lleven a sus archivos de pruebas. El título incorpora el ID que después buscará Ostin en el reporte de Playwright.

### Crear un complejo

```gherkin
# language: es
Característica: Crear un complejo
  Esquema del escenario: <id> Crear un complejo
    Dado un administrador en el listado de complejos de prueba
    Cuando registra un complejo con nombre "<nombre>", ubicación "<ubicacion>" y contacto "<contacto>"
    Entonces el alta de complejo queda "<resultado>" y se comprueba en el listado

    Ejemplos:
      | id | nombre | ubicacion | contacto | resultado |
      | CO-I-01 | vacío | U1 | C1 | rechazado |
      | CO-I-02 | vacío | AvSur | Tel | rechazado |
      | CO-I-03 | vacío | U255 | C255 | rechazado |
      | CO-I-04 | N1 | vacío | C1 | rechazado |
      | CO-I-05 | N1 | U1 | vacío | rechazado |
      | CO-I-06 | N1 | AvSur | C255 | guardado |
      | CO-I-07 | N1 | U255 | Tel | guardado |
      | CO-I-08 | Central | vacío | Tel | rechazado |
      | CO-I-09 | Central | U1 | C255 | guardado |
      | CO-I-10 | Central | AvSur | vacío | rechazado |
      | CO-I-11 | Central | U255 | C1 | guardado |
      | CO-I-12 | N100 | vacío | C255 | rechazado |
      | CO-I-13 | N100 | U1 | Tel | guardado |
      | CO-I-14 | N100 | AvSur | C1 | guardado |
      | CO-I-15 | N100 | U255 | vacío | rechazado |
```

### Editar un complejo

```gherkin
# language: es
Característica: Editar un complejo
  Esquema del escenario: <id> Editar un complejo
    Dado un administrador y un complejo activo con datos originales conocidos
    Cuando edita ese complejo con nombre "<nombre>", ubicación "<ubicacion>" y contacto "<contacto>"
    Entonces la edición del complejo queda "<resultado>" y se comprueba en el mismo registro

    Ejemplos:
      | id | nombre | ubicacion | contacto | resultado |
      | CO-U-01 | vacío | U1 | C1 | rechazado |
      | CO-U-02 | vacío | AvSur | Tel | rechazado |
      | CO-U-03 | vacío | U255 | C255 | rechazado |
      | CO-U-04 | N1 | vacío | C1 | rechazado |
      | CO-U-05 | N1 | U1 | vacío | rechazado |
      | CO-U-06 | N1 | AvSur | C255 | guardado |
      | CO-U-07 | N1 | U255 | Tel | guardado |
      | CO-U-08 | Central | vacío | Tel | rechazado |
      | CO-U-09 | Central | U1 | C255 | guardado |
      | CO-U-10 | Central | AvSur | vacío | rechazado |
      | CO-U-11 | Central | U255 | C1 | guardado |
      | CO-U-12 | N100 | vacío | C255 | rechazado |
      | CO-U-13 | N100 | U1 | Tel | guardado |
      | CO-U-14 | N100 | AvSur | C1 | guardado |
      | CO-U-15 | N100 | U255 | vacío | rechazado |
```

### Crear una cancha

```gherkin
# language: es
Característica: Crear una cancha
  Esquema del escenario: <id> Crear una cancha
    Dado un administrador con los complejos de prueba Norte y Sur activos
    Cuando registra en "<complejo>" una cancha "<nombre>" de tipo "<deporte>" a <tarifa> Bs por hora con portada "<portada>"
    Entonces el alta de cancha queda "<resultado>" y se comprueba en el listado

    Ejemplos:
      | id | complejo | nombre | deporte | tarifa | portada | resultado |
      | CA-I-01 | Norte | vacío | Futsal | 1 | ninguna | rechazado |
      | CA-I-02 | Norte | N1 | Wally | 0 | PNG | rechazado |
      | CA-I-03 | Sur | vacío | Racket | 2 | PNG | rechazado |
      | CA-I-04 | Sur | N1 | Padel | 100 | ninguna | guardado |
      | CA-I-05 | Norte | CanchaSur | Futsal | 100 | PNG | guardado |
      | CA-I-06 | Norte | N30 | Wally | 2 | ninguna | guardado |
      | CA-I-07 | Sur | CanchaSur | Racket | 0 | ninguna | rechazado |
      | CA-I-08 | Sur | N30 | Padel | 1 | PNG | guardado |
      | CA-I-09 | Norte | N1 | Racket | 1 | ninguna | guardado |
      | CA-I-10 | Norte | CanchaSur | Padel | 2 | ninguna | guardado |
      | CA-I-11 | Sur | vacío | Wally | 100 | ninguna | rechazado |
      | CA-I-12 | Sur | N1 | Futsal | 2 | ninguna | guardado |
      | CA-I-13 | Norte | CanchaSur | Wally | 1 | ninguna | guardado |
      | CA-I-14 | Norte | N30 | Futsal | 0 | ninguna | rechazado |
      | CA-I-15 | Norte | N30 | Racket | 100 | ninguna | guardado |
      | CA-I-16 | Norte | vacío | Padel | 1 | ninguna | rechazado |
      | CA-I-17 | Norte | N1 | Padel | 0 | ninguna | rechazado |
```

### Ajustar la tarifa de una cancha

```gherkin
# language: es
Característica: Ajustar la tarifa de una cancha
  Esquema del escenario: <id> Ajustar la tarifa de una cancha
    Dado un administrador y una cancha activa con tarifa de <anterior> Bs por hora
    Cuando intenta ajustar el precio a <nueva> Bs por hora
    Entonces el ajuste queda "<resultado>" y se comprueba la tarifa de la misma cancha

    Ejemplos:
      | id | anterior | nueva | resultado |
      | CA-U-01 | 80 | 0 | rechazado |
      | CA-U-02 | 80 | 1 | guardado |
      | CA-U-03 | 80 | 2 | guardado |
      | CA-U-04 | 80 | 120 | guardado |
      | CA-U-05 | 150 | 0 | rechazado |
      | CA-U-06 | 150 | 1 | guardado |
      | CA-U-07 | 150 | 2 | guardado |
      | CA-U-08 | 150 | 120 | guardado |
```

## Relación con los entregables anteriores

Los casos previos de [Complejos y Canchas](../../e2e/data/altas.ts) contienen valores de particiones y fronteras con una marca de canal UI o API. Se retomaron los controles que se pueden operar en pantalla y se generaron las cuatro matrices anteriores para esta instancia. Los identificadores nuevos permiten distinguir una edición por navegador de una integración anterior ejecutada por HTTP.
