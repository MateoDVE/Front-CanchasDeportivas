# language: es

@complejos @marcelo
Característica: Gestión de complejos deportivos
  Como administrador de SportReserva
  Quiero gestionar los complejos deportivos
  Para mantener actualizada la información de las sedes

  @insert @pairwise
  Esquema del escenario: <id> Crear un complejo
    Dado un administrador en el listado de complejos de prueba
    Cuando registra un complejo con nombre "<nombre>", ubicación "<ubicacion>" y contacto "<contacto>"
    Entonces el alta de complejo queda "<resultado>" y se comprueba en el listado

    Ejemplos:
      | id      | nombre  | ubicacion | contacto | resultado |
      | CO-I-01 | vacío   | U1        | C1       | rechazado |
      | CO-I-02 | vacío   | AvSur     | Tel      | rechazado |
      | CO-I-03 | vacío   | U255      | C255     | rechazado |
      | CO-I-04 | N1      | vacío     | C1       | rechazado |
      | CO-I-05 | N1      | U1        | vacío    | rechazado |
      | CO-I-06 | N1      | AvSur     | C255     | guardado  |
      | CO-I-07 | N1      | U255      | Tel      | guardado  |
      | CO-I-08 | Central | vacío     | Tel      | rechazado |
      | CO-I-09 | Central | U1        | C255     | guardado  |
      | CO-I-10 | Central | AvSur     | vacío    | rechazado |
      | CO-I-11 | Central | U255      | C1       | guardado  |
      | CO-I-12 | N100    | vacío     | C255     | rechazado |
      | CO-I-13 | N100    | U1        | Tel      | guardado  |
      | CO-I-14 | N100    | AvSur     | C1       | guardado  |
      | CO-I-15 | N100    | U255      | vacío    | rechazado |

  @update @pairwise
  Esquema del escenario: <id> Editar un complejo
    Dado un administrador y un complejo activo con datos originales conocidos
    Cuando edita ese complejo con nombre "<nombre>", ubicación "<ubicacion>" y contacto "<contacto>"
    Entonces la edición del complejo queda "<resultado>" y se comprueba en el mismo registro

    Ejemplos:
      | id      | nombre  | ubicacion | contacto | resultado |
      | CO-U-01 | vacío   | U1        | C1       | rechazado |
      | CO-U-02 | vacío   | AvSur     | Tel      | rechazado |
      | CO-U-03 | vacío   | U255      | C255     | rechazado |
      | CO-U-04 | N1      | vacío     | C1       | rechazado |
      | CO-U-05 | N1      | U1        | vacío    | rechazado |
      | CO-U-06 | N1      | AvSur     | C255     | guardado  |
      | CO-U-07 | N1      | U255      | Tel      | guardado  |
      | CO-U-08 | Central | vacío     | Tel      | rechazado |
      | CO-U-09 | Central | U1        | C255     | guardado  |
      | CO-U-10 | Central | AvSur     | vacío    | rechazado |
      | CO-U-11 | Central | U255      | C1       | guardado  |
      | CO-U-12 | N100    | vacío     | C255     | rechazado |
      | CO-U-13 | N100    | U1        | Tel      | guardado  |
      | CO-U-14 | N100    | AvSur     | C1       | guardado  |
      | CO-U-15 | N100    | U255      | vacío    | rechazado |

  @select @happy-path
  Escenario: CO-S-01 Consultar un complejo
    Dado que existe un complejo de prueba con datos conocidos
    Cuando el administrador abre Complejos & Canchas y localiza la tarjeta del complejo
    Entonces su tarjeta muestra el nombre, la ubicación, el contacto y el estado ACTIVO preparados

  @delete @happy-path
  Escenario: CO-D-01 Dar de baja un complejo
    Dado que existe un complejo de prueba en estado activo
    Cuando el administrador pulsa Deshabilitar en la tarjeta del complejo
    Y confirma Cambiar estado del complejo una sola vez
    Entonces la misma tarjeta muestra INACTIVO después de recargar el listado
