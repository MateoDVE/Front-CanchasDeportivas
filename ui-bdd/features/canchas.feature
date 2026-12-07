# language: es
@robert @canchas
Característica: CRUD de canchas desde el panel administrativo
  Como administrador de SportReserva
  Quiero registrar, ajustar, consultar y deshabilitar canchas
  Para mantener actualizada la oferta de cada complejo

  @insert @pairwise
  Esquema del escenario: <id> Crear una cancha
    Dado un administrador con los complejos de prueba Norte y Sur activos
    Cuando registra en "<complejo>" una cancha "<nombre>" de tipo "<deporte>" a <tarifa> Bs por hora con portada "<portada>"
    Entonces el alta de cancha queda "<resultado>" y se comprueba en el listado

    Ejemplos:
      | id      | complejo | nombre    | deporte | tarifa | portada | resultado |
      | CA-I-01 | Norte    | vacío     | Futsal  | 1      | ninguna | rechazado |
      | CA-I-02 | Norte    | N1        | Wally   | 0      | PNG     | rechazado |
      | CA-I-03 | Sur      | vacío     | Racket  | 2      | PNG     | rechazado |
      | CA-I-04 | Sur      | N1        | Padel   | 100    | ninguna | guardado  |
      | CA-I-05 | Norte    | CanchaSur | Futsal  | 100    | PNG     | guardado  |
      | CA-I-06 | Norte    | N30       | Wally   | 2      | ninguna | guardado  |
      | CA-I-07 | Sur      | CanchaSur | Racket  | 0      | ninguna | rechazado |
      | CA-I-08 | Sur      | N30       | Padel   | 1      | PNG     | guardado  |
      | CA-I-09 | Norte    | N1        | Racket  | 1      | ninguna | guardado  |
      | CA-I-10 | Norte    | CanchaSur | Padel   | 2      | ninguna | guardado  |
      | CA-I-11 | Sur      | vacío     | Wally   | 100    | ninguna | rechazado |
      | CA-I-12 | Sur      | N1        | Futsal  | 2      | ninguna | guardado  |
      | CA-I-13 | Norte    | CanchaSur | Wally   | 1      | ninguna | guardado  |
      | CA-I-14 | Norte    | N30       | Futsal  | 0      | ninguna | rechazado |
      | CA-I-15 | Norte    | N30       | Racket  | 100    | ninguna | guardado  |
      | CA-I-16 | Norte    | vacío     | Padel   | 1      | ninguna | rechazado |
      | CA-I-17 | Norte    | N1        | Padel   | 0      | ninguna | rechazado |

  @update @pairwise
  Esquema del escenario: <id> Ajustar la tarifa de una cancha
    Dado un administrador y una cancha activa con tarifa de <anterior> Bs por hora
    Cuando intenta ajustar el precio a <nueva> Bs por hora
    Entonces el ajuste queda "<resultado>" y se comprueba la tarifa de la misma cancha

    Ejemplos:
      | id      | anterior | nueva | resultado |
      | CA-U-01 | 80       | 0     | rechazado |
      | CA-U-02 | 80       | 1     | guardado  |
      | CA-U-03 | 80       | 2     | guardado  |
      | CA-U-04 | 80       | 120   | guardado  |
      | CA-U-05 | 150      | 0     | rechazado |
      | CA-U-06 | 150      | 1     | guardado  |
      | CA-U-07 | 150      | 2     | guardado  |
      | CA-U-08 | 150      | 120   | guardado  |

  @select @happy-path
  Escenario: CA-S-01 Consultar una cancha
    Dado que existe una cancha de prueba con datos conocidos
    Cuando el administrador abre Complejos & Canchas y localiza la fila de la cancha
    Entonces su fila muestra el nombre, el deporte, la tarifa por hora y el estado ACTIVA preparados

  @delete @happy-path
  Escenario: CA-D-01 Dar de baja una cancha
    Dado que existe una cancha de prueba en estado activo
    Cuando el administrador pulsa Deshabilitar en la fila de la cancha
    Y confirma Cambiar estado de la cancha una sola vez
    Entonces la misma fila muestra INACTIVA después de recargar el listado
