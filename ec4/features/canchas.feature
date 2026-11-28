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

  Escenario: CA-06 Conservar la tarifa cuando se rechaza un precio cero
    Dado que el administrador tiene una cancha con una tarifa de 100 Bs por hora
    Cuando intenta cambiar la tarifa de esa cancha a 0 Bs por hora
    Entonces la cancha conserva su tarifa de 100 Bs por hora
