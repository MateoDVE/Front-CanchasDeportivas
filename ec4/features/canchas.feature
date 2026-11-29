# language: es
@ec4 @canchas
Característica: Administración de canchas

  Esquema del escenario: <id> Registrar una cancha válida en un complejo
    Dado que el administrador gestiona un complejo de prueba
    Cuando registra la cancha "<nombre>" de tipo "<deporte>" a <tarifa> Bs por hora
    Entonces la cancha "<nombre>" queda activa en el complejo con tipo "<deporte>" y <tarifa> Bs por hora

    Ejemplos:
      | id    | nombre       | deporte | tarifa |
      | CA-01 | Cancha Norte | Futsal  | 100    |
      | CA-02 | Cancha Sur   | Padel   | 150    |

  Escenario: CA-03 Rechazar el alta de una cancha con tarifa cero
    Dado que el complejo de prueba no tiene una cancha con un nombre exclusivo
    Cuando intenta registrar esa cancha de tipo "Futsal" a 0 Bs por hora
    Entonces el alta se rechaza y el complejo sigue sin esa cancha

  Escenario: CA-04 Cambiar el nombre de una cancha
    Dado que el administrador tiene una cancha registrada en su complejo
    Cuando cambia el nombre de esa cancha a "Cancha Principal"
    Entonces la cancha se llama "Cancha Principal" y conserva su complejo

  Escenario: CA-05 Actualizar la tarifa de una cancha
    Dado que el administrador tiene una cancha con una tarifa de 100 Bs por hora
    Cuando cambia la tarifa de esa cancha a 120 Bs por hora
    Entonces la cancha muestra una tarifa de 120 Bs por hora

  Escenario: CA-06 Conservar la tarifa cuando se rechaza un precio cero
    Dado que el administrador tiene una cancha con una tarifa de 100 Bs por hora
    Cuando intenta cambiar la tarifa de esa cancha a 0 Bs por hora
    Entonces la cancha conserva su tarifa de 100 Bs por hora

  Escenario: CA-07 Consultar una cancha en el listado administrativo
    Dado que el administrador tiene una cancha registrada en su complejo
    Cuando consulta el listado administrativo de canchas
    Entonces la cancha aparece en el listado con su complejo, tipo "Futsal" y 100 Bs por hora

  Escenario: CA-08 Dar de baja una cancha activa
    Dado que el administrador tiene una cancha activa
    Cuando cambia una sola vez el estado de esa cancha
    Entonces la cancha queda inactiva
