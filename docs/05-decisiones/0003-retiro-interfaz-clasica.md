# 0003 · Retiro de la interfaz clásica

## Contexto

El Panel mantenía dos interfaces: la clásica (inicio por rol, equipo, usuarios, estadísticas y
configuración) y el espacio de trabajo de la plataforma. La clásica dependía de rutas `/api` y consultas
GraphQL que la plataforma ya cubre, y duplicaba pantallas y permisos.

## Decisión

- `/home` muestra el inicio de la plataforma; si el servidor no la tiene activa, un aviso lo indica.
- Las rutas clásicas redirigen a su equivalente: `/equipo` y `/usuarios` → `/espacio/organizacion?view=personas`,
  `/statistics` → `/espacio/metricas`, `/config` → Accesos.
- Se eliminaron las vistas, hooks, rutas `/api` y documentos GraphQL que solo usaba la interfaz clásica.

## Consecuencias

- Un solo camino por función, con los permisos que valida el API de la plataforma.
- Un servidor sin la plataforma activa (`TICKETS_PLATFORM_ENABLED`) ya no tiene inicio clásico de respaldo:
  ver [configuración](../04-operacion/configuracion.md).
