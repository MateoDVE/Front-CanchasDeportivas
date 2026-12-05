# Diagnóstico individual de PR-H-01

Extracto original del diagnóstico generado por Playwright durante la preparación.

- Name: features\reserva.feature.spec.js >> Reserva, pago y anulación de una cancha >> <id> Completar la reserva entre <inicio> y <fin> >> PR-H-01 Completar la reserva entre 09:00 y 09:30
- Location: ui-bdd\.generated\features\reserva.feature.spec.js:8:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/Saldo pendiente al llegar: Bs\s*50[.,]00$/)
Expected: visible
Timeout: 12000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/Saldo pendiente al llegar: Bs\s*50[.,]00$/) with timeout 12000ms
  - waiting for getByText(/Saldo pendiente al llegar: Bs\s*50[.,]00$/)

```

```yaml
- navigation "Navegación principal":
  - button "SportReserva":
    - img "SportReserva"
  - button "Inicio"
  - button "Canchas"
  - button "Cómo funciona"
  - button "Mis reservas"
  - button "CD Cliente Demostración CLIENTE"
  - button "Salir"
  - button "Reservar cancha"
- main:
  - button "← Volver al detalle de cancha"
  - text: ⏱️
  - paragraph: "Bloqueo de horario activo:"
  - paragraph: 04:48
  - text: Plazo para enviar comprobante
  - status: Tu reserva se cancelará automáticamente al vencer el tiempo si no envías el comprobante del anticipo.
  - heading "Pagar anticipo" [level=1]
  - paragraph: Registra tu pago del 25% para asegurar tu turno
  - text: "Anticipo requerido (25%) Bs 12.50 Saldo pendiente al llegar: Bs 37.50 Método de pago"
  - button "📱 Pago QR"
  - paragraph: "Escanea el código QR oficial del complejo:"
  - img "Código QR de Pago"
  - text: QR Simple / Banco Monto pagado (Bs)
  - spinbutton "Monto pagado": "12.5"
  - text: Adjuntar captura del comprobante
  - button "Choose File"
  - button "Enviar comprobante a validación" [disabled]
- contentinfo:
  - button "SportReserva":
    - img "SportReserva"
  - paragraph: Consulta canchas, elige tu horario y gestiona tus reservas.
  - heading "Plataforma" [level=4]
  - link "Explorar canchas":
    - /url: /courts
  - link "Mis reservas":
    - /url: /my-reservations
  - link "Iniciar sesión":
    - /url: /login
  - heading "Complejos deportivos" [level=4]
  - paragraph: Consulta la ubicación y los datos de contacto de cada complejo en el catálogo.
  - link "Ver complejos y canchas":
    - /url: /courts
```
