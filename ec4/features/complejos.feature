
# language: es
@ec4 @complejos
Característica: Administración de complejos deportivos
  Como administrador de SportReserva
  Quiero registrar, actualizar, consultar y dar de baja complejos deportivos
  Para mantener actualizada la información de los establecimientos del sistema.

  @insert @happy-path
  Esquema del escenario: <id> Registrar el complejo <nombre>
    Dado que el administrador dispone de una sesión autenticada
    Cuando registra un complejo con nombre "<nombre>", ubicación "<ubicacion>" y contacto "<contacto>"
    Entonces el registro del complejo responde con código HTTP 201
    Y el complejo registrado conserva los datos enviados y está activo

    Ejemplos:
      | id    | nombre         | ubicacion     | contacto |
      | CO-01 | Complejo Norte | Av. América   | 70000001 |
      | CO-02 | Complejo Sur   | Av. Petrolera | 70000002 |

  @insert @unhappy-path
  Escenario: CO-03 Rechazar el registro de un complejo con nombre vacío
    Dado que el administrador dispone de una ubicación exclusiva sin complejos registrados
    Cuando intenta registrar un complejo con nombre vacío y los demás datos válidos
    Entonces el registro del complejo responde con código HTTP 400
    Y no existe ningún complejo registrado con la ubicación exclusiva

  @update @happy-path
  Escenario: CO-04 Actualizar el nombre de un complejo deportivo
    Dado que el administrador tiene un complejo activo registrado
    Cuando actualiza el nombre del complejo a "Complejo Central"
    Entonces la actualización del complejo responde con código HTTP 200
    Y el complejo conserva su identificador y presenta el nombre "Complejo Central"

  @update @happy-path
  Escenario: CO-05 Actualizar la ubicación de un complejo deportivo
    Dado que el administrador tiene un complejo activo registrado
    Cuando actualiza la ubicación del complejo a "Av. Blanco Galindo"
    Entonces la actualización del complejo responde con código HTTP 200
    Y el complejo presenta la ubicación "Av. Blanco Galindo" y conserva su nombre original

  @update @unhappy-path
  Escenario: CO-06 Rechazar la actualización de un complejo con nombre vacío
    Dado que el administrador tiene un complejo activo registrado
    Cuando intenta actualizar el nombre del complejo con un valor vacío
    Entonces la actualización del complejo responde con código HTTP 400
    Y el complejo conserva su nombre original después del rechazo

  @select @happy-path
  Escenario: CO-07 Consultar un complejo deportivo registrado
    Dado que el administrador tiene un complejo registrado con datos conocidos
    Cuando consulta el listado administrativo de complejos deportivos
    Entonces la consulta de complejos responde con código HTTP 200
    Y el complejo preparado aparece por su identificador con los datos originales

  @delete @happy-path
  Escenario: CO-08 Dar de baja un complejo activo
    Dado que el administrador tiene un complejo activo registrado
    Cuando da de baja ese complejo
    Entonces la baja del complejo responde con código HTTP 204
    Y el complejo figura como inactivo en administración
