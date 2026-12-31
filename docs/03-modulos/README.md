# Módulos y casos de uso

Cada documento describe un área: sus casos de uso (CU), su funcionamiento técnico y las reglas vigentes.
El código de cada área está en `src/features/<área>` ([estructura](../02-arquitectura/estructura.md)).

| Módulo | Casos de uso |
| --- | --- |
| [Inicio, acceso y navegación](inicio-y-navegacion.md) | CU-01, CU-02, CU-03, CU-15, CU-22 |
| [Tickets](tickets.md) | CU-04, CU-05, CU-06 |
| [Personas y accesos](personas-y-accesos.md) | CU-07, CU-08, CU-10 |
| [Calendario](calendario.md) | CU-09 |
| [Infraestructura](infraestructura.md) | CU-11, CU-12, CU-13 |
| [Métricas y auditoría](metricas-y-auditoria.md) | CU-14 |
| [Aplicaciones corporativas](aplicaciones-corporativas.md) | CU-16, CU-19 |
| [Recursos humanos](rrhh.md) | CU-17, CU-18, CU-RH-01 |
| [Comunicación](comunicacion.md) | CU-20 |
| [Juzgado](juzgado.md) | CU-21, CU-24 |
| [VIVI](vivi.md) | CU-23 |
| [APP REM: soporte](apprem-soporte.md) | — |
| [PMT](pmt.md) | CU-PMT-01, CU-PMT-02 |
| [CCT](cct.md) | CU-CCT-ASIG, CU-25 a CU-28 |
| [Operaciones y rutas](operaciones-y-rutas.md) | Índice transversal y criterios de cobertura |

Los enlaces al código de los casos de uso fijan una revisión de GitHub para que sigan abriendo aunque los
archivos cambien de nombre; la ruta vigente está en el texto del enlace. Al modificar un comportamiento,
actualiza su caso de uso en el mismo PR.
