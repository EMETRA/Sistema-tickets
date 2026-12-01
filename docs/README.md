# Documentación del Panel

Ordenada por lo que necesitas hacer. Cada carpeta tiene su índice; los documentos describen lo **vigente**
(lo histórico queda en el historial de Git y en los PR).

| Carpeta | Para qué | Empieza por |
| --- | --- | --- |
| [01-inicio](01-inicio/laboratorio.md) | Levantar el Panel en tu equipo y probarlo sin la red institucional | [Laboratorio](01-inicio/laboratorio.md) y [CONTRIBUTING](../CONTRIBUTING.md) |
| [02-arquitectura](02-arquitectura/README.md) | Cómo está construido: capas, estructura, consultas, formularios, seguridad, accesibilidad y línea visual | [Visión general](02-arquitectura/general.md) |
| [03-modulos](03-modulos/README.md) | Qué hace cada área y sus casos de uso (CU) | [Índice de módulos](03-modulos/README.md) |
| [04-operacion](04-operacion/configuracion.md) | Desplegar, configurar, operar y mantener en los servidores | [Despliegue](04-operacion/despliegue.md) y [configuración](04-operacion/configuracion.md) |
| [05-decisiones](05-decisiones/README.md) | Por qué se eligió cada enfoque | [Registro de decisiones](05-decisiones/README.md) |

## Reglas para documentar

- Un tema, un documento: si ya existe, se actualiza; no se crean notas con fecha ni «resúmenes de cambios».
- Al cambiar un comportamiento se actualiza su caso de uso en `03-modulos` en el mismo PR.
- Una decisión de arquitectura nueva se registra en `05-decisiones` (contexto, decisión, consecuencias).
- Nombres de archivo en minúsculas con guiones; las carpetas numeradas fijan el orden de lectura.
- Instrucciones de despliegue de un cambio puntual van en la descripción del PR, no en `docs/`.
