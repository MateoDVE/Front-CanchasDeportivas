# Diagnóstico del primer intento de CA-I-04 (y casos Pádel CA-I-08 y CA-I-10)

Extracto original del diagnóstico generado por Playwright durante la primera corrida completa sobre el commit `4c6495d`.

- Name: `features/canchas.feature.spec.js >> CRUD de canchas desde el panel administrativo >> <id> Crear una cancha >> CA-I-04 Crear una cancha`
- Location: `ui-bdd/.features-gen-robert/features/canchas.feature.spec.js:26:5`
- Captura del fallo: [CA-I-04-primer-intento.png](CA-I-04-primer-intento.png)

## Error details

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('table.data-table').filter({ has: getByRole('columnheader', { name: 'Tipo de Cancha' }) }).locator('tbody tr').first().locator('td').nth(1)
Expected: "Pádel"
Received: "Padel"
Timeout:  12000ms

Call log:
  - Expect "toHaveText" locator('table.data-table').filter({ has: getByRole('columnheader', { name: 'Tipo de Cancha' }) }).locator('tbody tr').first().locator('td').nth(1) with timeout 12000ms
  - waiting for locator('table.data-table').filter({ has: getByRole('columnheader', { name: 'Tipo de Cancha' }) }).locator('tbody tr').first().locator('td').nth(1)
    28 × locator resolved to <td _ngcontent-ng-c1033058937="">…</td>
       - unexpected value "Padel"
```

```yaml
- cell "Padel"
```

## Causa y resolución aplicada en la reprueba

En `src/app/pages/admin/admin-dashboard.html`, el selector `#court-type` muestra la opción visible `<option value="Padel">Pádel</option>` (con tilde), mientras que la tabla administrativa (`td.nth(1)`) renderiza directamente el código guardado en el campo `court.courtType` (`"Padel"`, sin tilde).

En el primer intento, `CanchaSupport.verificarAltaGuardada()` reutilizaba `DEPORTE_VISIBLE['Padel']` (`"Pádel"`) para validar la celda de la tabla, provocando el fallo de `CA-I-04`, `CA-I-08` y `CA-I-10` (los tres escenarios con deporte `Padel`).

En el commit `fea862f` se separó en `ui-bdd/data/canchas.ts`:
- `DEPORTE_VISIBLE` (`"Pádel"`) para seleccionar y verificar la opción visible en `#court-type`.
- `DEPORTE_TABLA` (`"Padel"`) para comprobar la celda de la columna «Tipo de Cancha» en la tabla.

La aplicación Angular y el backend NestJS permanecieron sin cambios. En la reprueba posterior sobre `fea862f`, los 27 escenarios (incluidos `CA-I-04`, `CA-I-08` y `CA-I-10`) pasaron en 1,7 minutos sin reintentos.
