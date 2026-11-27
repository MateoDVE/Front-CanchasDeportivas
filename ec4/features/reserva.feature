# language: es
@ec4 @mateo
Característica: Reserva de una cancha con pago y anulación

  Escenario: PR-01 El cliente paga su reserva por completo y luego la anula
    Dado que el cliente elige una hora disponible en una cancha a 100 Bs por hora
    Cuando el cliente reserva esa hora
    Entonces la reserva queda temporal con 100 Bs pendientes
    Cuando el cliente presenta el comprobante del anticipo
    Entonces el anticipo queda pendiente de validación y el saldo sigue en 100 Bs
    Cuando secretaría valida el anticipo
    Entonces la reserva queda confirmada con 25 Bs pagados y 75 Bs pendientes
    Cuando secretaría cobra el saldo pendiente en efectivo
    Entonces quedan pagados los 100 Bs de la reserva y el saldo es cero
    Cuando el cliente solicita la anulación
    Entonces esa misma reserva queda cancelada
