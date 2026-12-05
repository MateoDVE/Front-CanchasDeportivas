# EC4 · Cómo ejecutar una prueba individual de SportReserva

Abre PowerShell en la carpeta `Calidad` y entra al frontend. Si es la primera vez que ejecutas EC4 en este equipo, completa primero la [preparación inicial](#preparación-inicial).

```powershell
cd .\FrontCanchasDeportivas
```

Elige **uno** de los siguientes comandos. Cada uno filtra por el identificador de un solo caso. Playwright inicia la API local en el puerto `3104`, usa datos en memoria y cierra la API al terminar.

## Proceso principal de reserva, pago y anulación · PR-01

```powershell
npm.cmd run test:ec4:local -- --grep PR-01
```

El cliente reserva una hora por Bs 100 y presenta el comprobante. Secretaría valida el anticipo de Bs 25 y cobra los Bs 75 restantes. El caso pasa cuando el cliente anula **esa misma reserva** y se comprueba que quedó cancelada con saldo cero. Todo el recorrido cuenta como una sola prueba. [Ver escenario](../../ec4/features/reserva.feature)

## Tabla Complejos · CO-01

```powershell
npm.cmd run test:ec4:local -- --grep CO-01
```

El administrador registra **Complejo Norte**, con ubicación *Av. América* y contacto `70000001`. La prueba verifica que la API responde `201` y que, al consultar el complejo creado, sigue activo y conserva los datos enviados. [Ver escenario](../../ec4/features/complejos.feature)

## Tabla Canchas · CA-01

```powershell
npm.cmd run test:ec4:local -- --grep CA-01
```

El administrador registra **Cancha Norte** en un complejo de prueba. El caso comprueba que la cancha queda activa, pertenece a ese complejo, es de tipo Futsal y tiene una tarifa de Bs 100 por hora. [Ver escenario](../../ec4/features/canchas.feature)

Al ejecutar cualquiera de los tres comandos, busca `Running 1 test` al inicio y **`1 passed`** al final. Para abrir el reporte de ese caso, ejecuta `npm.cmd run test:ec4:report` antes de lanzar el siguiente.

## Preparación inicial

1. Usa Node.js 22.20 y conserva el backend y el frontend como carpetas hermanas. Desde `Calidad`, instala las dependencias y compila el backend que Playwright iniciará.

   ```powershell
   cd .\back-canchas-deportivas
   npm.cmd ci
   npm.cmd run build
   cd ..\FrontCanchasDeportivas
   npm.cmd ci
   if (!(Test-Path .env.e2e)) { Copy-Item .env.e2e.example .env.e2e }
   ```

2. En `FrontCanchasDeportivas/.env.e2e`, establece `E2E_RUN=true`. Para las dos altas, completa `EC4_ADMIN_EMAIL` y `EC4_ADMIN_PASSWORD`. Para PR-01, completa también `EC4_CLIENTE_EMAIL`, `EC4_CLIENTE_PASSWORD`, `EC4_SECRETARIA_EMAIL` y `EC4_SECRETARIA_PASSWORD`. Usa las cuentas de demostración del [login local](../../src/app/pages/login/login.ts).
3. Desde esa misma terminal, ejecuta directamente el comando del caso elegido.
