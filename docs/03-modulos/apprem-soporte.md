# APP REM: soporte

Bitácora de operaciones de APP REM por agente, para dar soporte en línea desde Informática.

Código: `src/features/apprem`. API: `api-tickets` → `GET /platform/apprem-soporte/*` (solo lectura).

## Consultar qué hizo un agente y por qué falló

**Actor:** administración efectiva de Tickets o cuenta con `TICKETS_APPREM_SOPORTE_LEER` (solo soporte).

**Precondiciones:** plataforma activa, módulo `apprem-soporte` registrado y activo, y `SELECT` de la cuenta de api-tickets sobre `ADMEMETRA.TB_APPREM_BITACORA`, que escribe api-apprem_v2. La ruta es `/home/informatica/soporte/apprem-soporte`.

**Flujo**

1. **Agentes**: buscar por chapa, usuario o código de empleado. Se ven las operaciones, los fallos (con error o rechazadas), la última actividad, la versión de la app y el equipo. Sin fechas se consultan los últimos 7 días.
2. **Ver operaciones** o **Ver fallos** abre la lista de ese agente. Se filtra por resultado (con fallo, error, rechazado, correcto), origen (registrado por la API o reportado por la app), operación, texto (placa, remisión o mensaje de error) o el identificador que la app muestra en sus avisos.
3. **Ver detalle** muestra lo que vio el agente, lo que se intentó grabar, lo que respondió la API y el detalle técnico del fallo (por ejemplo el ORA). También muestra los otros registros de la misma solicitud, como el reporte de la app de un fallo sin red.

**Límites:** solo lectura. La bitácora guarda 90 días y nunca contiene contraseñas, tokens, datos de tarjeta ni fotografías. Sí contiene placa, remisión, nombre y montos.
