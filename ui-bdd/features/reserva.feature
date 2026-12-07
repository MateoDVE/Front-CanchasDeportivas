# language: es
@mateo @reservas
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
      | id      | inicio | fin   | total | anticipo | saldo  |
      | PR-H-01 | 09:00  | 09:30 | 50    | 12.50    | 37.50  |
      | PR-H-02 | 10:00  | 11:00 | 100   | 25.00    | 75.00  |
      | PR-H-03 | 14:00  | 15:30 | 150   | 37.50    | 112.50 |
