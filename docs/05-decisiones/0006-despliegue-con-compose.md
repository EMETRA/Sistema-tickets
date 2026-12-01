# 0006 · Despliegue solo con Docker Compose

## Contexto

Los servidores se actualizaban con `scripts/actualizar-servicio-preservando.py`. El script compensaba que el
despliegue no estaba descrito completo en los archivos: había que recordar overlays (`-f`), carpetas y
nombres de proyecto, y algunas redes, alias o montajes se conectaban a mano. Comprobaba todo eso antes de
recrear, pero agregaba una herramienta propia que el equipo tenía que entender y mantener.

## Decisión

- Todo el despliegue queda en Compose: servicios, perfiles, redes, alias y volúmenes.
- El `.env` de cada servidor declara `COMPOSE_PROJECT_NAME` (el nombre de siempre) y `COMPOSE_PROFILES`
  (`produccion` o `qa`). Con eso, actualizar es `docker compose up -d --build` y revisar antes es
  `docker compose config`.
- Se retira el `.py` con sus pruebas. CI comprueba que cada perfil sea válido y levante su servicio.
- Se aplica igual en Sistema-tickets, api-tickets y api-autenticacion.

## Consecuencias

- Cualquier persona que sepa Docker puede desplegar sin conocer un script propio.
- La comparación de montajes y redes deja de ser automática: es un paso de la migración inicial y se revisa
  con `docker compose config` cuando cambia el Compose. Una red o un montaje agregado a mano se pierde al
  recrear, así que todo cambio de infraestructura se hace en el Compose.
- Cada servidor necesita una migración única ([despliegue](../04-operacion/despliegue.md)).
