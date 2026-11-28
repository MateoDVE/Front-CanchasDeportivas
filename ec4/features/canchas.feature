# language: es
@ec4 @canchas
Característica: Administración de canchas

  Escenario: CA-06 Conservar la tarifa cuando se rechaza un precio cero
    Dado que el administrador tiene una cancha con una tarifa de 100 Bs por hora
    Cuando intenta cambiar la tarifa de esa cancha a 0 Bs por hora
    Entonces la cancha conserva su tarifa de 100 Bs por hora
