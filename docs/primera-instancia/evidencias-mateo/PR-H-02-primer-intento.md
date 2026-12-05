# Diagnóstico individual de PR-H-02

Extracto original del diagnóstico generado por Playwright durante la preparación.

- Name: features\reserva.feature.spec.js >> Reserva, pago y anulación de una cancha >> <id> Completar la reserva entre <inicio> y <fin> >> PR-H-02 Completar la reserva entre 10:00 y 11:00
- Location: ui-bdd\.generated\features\reserva.feature.spec.js:22:5

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('.reservation-card').filter({ has: getByRole('heading', { name: 'Cancha Mateo 1378bcfd', exact: true }) }).locator('.details > div').filter({ has: getByText('Saldo pendiente', { exact: true }) }).getByRole('strong')
Expected pattern: /^Bs\s*100[.,]00$/
Received string:  "Bs 75.00"
Timeout: 12000ms

Call log:
  - Expect "toHaveText" locator('.reservation-card').filter({ has: getByRole('heading', { name: 'Cancha Mateo 1378bcfd', exact: true }) }).locator('.details > div').filter({ has: getByText('Saldo pendiente', { exact: true }) }).getByRole('strong') with timeout 12000ms
  - waiting for locator('.reservation-card').filter({ has: getByRole('heading', { name: 'Cancha Mateo 1378bcfd', exact: true }) }).locator('.details > div').filter({ has: getByText('Saldo pendiente', { exact: true }) }).getByRole('strong')
    26 × locator resolved to <strong class="text-slate-800" _ngcontent-ng-c2418798233="">Bs 75.00</strong>
       - unexpected value "Bs 75.00"

```

```yaml
- strong: Bs 75.00
```
