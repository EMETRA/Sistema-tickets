# Operaciones y rutas

Relación transversal de operaciones del API, rutas del Panel y criterios de cobertura de los casos de uso.

<a id="operaciones"></a>

## Índice de operaciones y rutas

Las carpetas entre paréntesis agrupan rutas App Router sin añadirse a la URL; `[id]` y segmentos equivalentes son parámetros. Los BFF son intermediarios del mismo origen y no acceden por sí mismos a Oracle.

| Tipo | Archivo / ruta | Caso |
| --- | --- | --- |
| Pantalla | [src/app/(auth)/forgot-password/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28auth%29/forgot-password/page.tsx) | [CU-01](inicio-y-navegacion.md#cu-01) |
| Pantalla | [src/app/(auth)/login/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28auth%29/login/page.tsx) | [CU-01](inicio-y-navegacion.md#cu-01) |
| Pantalla | [src/app/(dashboard)/aplicaciones/en-desuso/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/aplicaciones/en-desuso/page.tsx) | [CU-03](inicio-y-navegacion.md#cu-03) |
| Pantalla | [src/app/(dashboard)/aplicaciones/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/aplicaciones/page.tsx) | [CU-03](inicio-y-navegacion.md#cu-03) |
| Pantalla | [src/app/(dashboard)/ayuda/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/ayuda/page.tsx) | [CU-15](inicio-y-navegacion.md#cu-15) |
| Pantalla | [src/app/(dashboard)/config/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/config/page.tsx) | [CU-07](personas-y-accesos.md#cu-07) |
| Pantalla | [src/app/(dashboard)/equipo/[id]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/equipo/%5Bid%5D/page.tsx) | [CU-10](personas-y-accesos.md#cu-10) |
| Pantalla | [src/app/(dashboard)/equipo/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/equipo/page.tsx) | [CU-10](personas-y-accesos.md#cu-10) |
| Pantalla | [src/app/(dashboard)/espacio/[section]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/espacio/%5Bsection%5D/page.tsx) | [CU-15](inicio-y-navegacion.md#cu-15) |
| Pantalla | [src/app/(dashboard)/espacio/registro/[type]/[id]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/espacio/registro/%5Btype%5D/%5Bid%5D/page.tsx) | [CU-11](infraestructura.md#cu-11) |
| Pantalla | [src/app/(dashboard)/home/[appId]/[sectionId]/[moduleId]/detail/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/%5BmoduleId%5D/detail/page.tsx) | [CU-03](inicio-y-navegacion.md#cu-03) |
| Pantalla | [src/app/(dashboard)/home/[appId]/[sectionId]/[moduleId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/%5BmoduleId%5D/page.tsx) | [CU-03](inicio-y-navegacion.md#cu-03) |
| Pantalla | [src/app/(dashboard)/home/[appId]/[sectionId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/page.tsx) | [CU-03](inicio-y-navegacion.md#cu-03) |
| Pantalla | [src/app/(dashboard)/home/[appId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/page.tsx) | [CU-03](inicio-y-navegacion.md#cu-03) |
| Pantalla | [src/app/(dashboard)/home/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/app/%28dashboard%29/home/page.tsx) | [CU-02](inicio-y-navegacion.md#cu-02) |
| Pantalla | [src/app/(dashboard)/mis-tickets/[ticketId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/mis-tickets/%5BticketId%5D/page.tsx) | [CU-05](tickets.md#cu-05) |
| Pantalla | [src/app/(dashboard)/mis-tickets/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/mis-tickets/page.tsx) | [CU-04](tickets.md#cu-04) |
| Pantalla | [src/app/(dashboard)/statistics/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/statistics/page.tsx) | [CU-02](inicio-y-navegacion.md#cu-02) |
| Pantalla | [src/app/(dashboard)/tickets-creation/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/tickets-creation/page.tsx) | [CU-04](tickets.md#cu-04) |
| Pantalla | [src/app/(dashboard)/tickets/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/tickets/page.tsx) | [CU-04](tickets.md#cu-04) |
| Pantalla | [src/app/(dashboard)/usuarios/[id]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/usuarios/%5Bid%5D/page.tsx) | [CU-07](personas-y-accesos.md#cu-07) |
| Pantalla | [src/app/(dashboard)/usuarios/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/usuarios/page.tsx) | [CU-07](personas-y-accesos.md#cu-07) |
| Pantalla | [src/app/unauthorized/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/unauthorized/page.tsx) | [CU-03](inicio-y-navegacion.md#cu-03) |
| BFF | [src/app/api/COM03/autores/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/autores/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/categorias/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/categorias/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/etiquetas/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/etiquetas/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/media/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/media/%5B...path%5D/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/noticia/[id]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/noticia/%5Bid%5D/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/noticias/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/noticias/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/notificaciones/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/notificaciones/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/permisos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/permisos/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/recursos/externos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/recursos/externos/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/COM03/recursos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/recursos/route.ts) | [CU-20](comunicacion.md#cu-20) |
| BFF | [src/app/api/JUZ01/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/b77da403cba653095c8156b0e2c13035a96b606b/src/app/api/JUZ01/%5B...path%5D/route.ts) | [CU-21](juzgado.md#cu-21) |
| BFF | [src/app/api/MOD01/reporteSemanal/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanal/route.ts) | [CU-19](aplicaciones-corporativas.md#cu-19) |
| BFF | [src/app/api/MOD01/reporteSemanalColaboradores/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanalColaboradores/route.ts) | [CU-19](aplicaciones-corporativas.md#cu-19) |
| BFF | [src/app/api/MOD01/reporteSemanalExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanalExcel/route.ts) | [CU-19](aplicaciones-corporativas.md#cu-19) |
| BFF | [src/app/api/MOD01/reporteSemanalSeguimiento/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanalSeguimiento/route.ts) | [CU-19](aplicaciones-corporativas.md#cu-19) |
| BFF | [src/app/api/MOD01/reportesSemanales/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reportesSemanales/route.ts) | [CU-19](aplicaciones-corporativas.md#cu-19) |
| BFF | [src/app/api/MOD04/visaNominaExportExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD04/visaNominaExportExcel/route.ts) | [CU-17](rrhh.md#cu-17) |
| BFF | [src/app/api/MOD05/reporteRhCamposDisponibles/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhCamposDisponibles/route.ts) | [CU-17](rrhh.md#cu-17) |
| BFF | [src/app/api/MOD05/reporteRhEstatusOpciones/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhEstatusOpciones/route.ts) | [CU-17](rrhh.md#cu-17) |
| BFF | [src/app/api/MOD05/reporteRhExportExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhExportExcel/route.ts) | [CU-17](rrhh.md#cu-17) |
| BFF | [src/app/api/MOD05/reporteRhResultados/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhResultados/route.ts) | [CU-17](rrhh.md#cu-17) |
| BFF | [src/app/api/MOD06/aplicaciones/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/aplicaciones/route.ts) | [CU-08](personas-y-accesos.md#cu-08) |
| BFF | [src/app/api/MOD06/empresas/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/empresas/route.ts) | [CU-08](personas-y-accesos.md#cu-08) |
| BFF | [src/app/api/MOD06/permisos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/permisos/route.ts) | [CU-08](personas-y-accesos.md#cu-08) |
| BFF | [src/app/api/MOD06/usuarios/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/usuarios/route.ts) | [CU-08](personas-y-accesos.md#cu-08) |
| BFF | [src/app/api/MOD07/manual/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manual/route.ts) | [CU-16](aplicaciones-corporativas.md#cu-16) |
| BFF | [src/app/api/MOD07/manualesAgrupados/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manualesAgrupados/route.ts) | [CU-16](aplicaciones-corporativas.md#cu-16) |
| BFF | [src/app/api/MOD07/manualesCategorias/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manualesCategorias/route.ts) | [CU-16](aplicaciones-corporativas.md#cu-16) |
| BFF | [src/app/api/MOD07/manualesDisponibles/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manualesDisponibles/route.ts) | [CU-16](aplicaciones-corporativas.md#cu-16) |
| BFF | [src/app/api/MOD08/reporteAnuladosExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD08/reporteAnuladosExcel/route.ts) | [CU-16](aplicaciones-corporativas.md#cu-16) |
| BFF | [src/app/api/MOD08/reporteAnuladosResultados/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD08/reporteAnuladosResultados/route.ts) | [CU-16](aplicaciones-corporativas.md#cu-16) |
| BFF | [src/app/api/MOD08/reporteAnuladosTipos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD08/reporteAnuladosTipos/route.ts) | [CU-16](aplicaciones-corporativas.md#cu-16) |
| BFF | [src/app/api/admin-dashboard/last-movements/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/last-movements/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/admin-dashboard/last-ticket/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/last-ticket/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/admin-dashboard/stats/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/stats/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/admin-dashboard/team-members/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/team-members/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/admin-dashboard/user-performance/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/user-performance/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/annual-report/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/annual-report/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/apps-catalog/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/apps-catalog/route.ts) | [CU-03](inicio-y-navegacion.md#cu-03) |
| BFF | [src/app/api/auth/recovery/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/auth/recovery/route.ts) | [CU-01](inicio-y-navegacion.md#cu-01) |
| BFF | [src/app/api/catalogs/categories/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/catalogs/categories/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/catalogs/priorities/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/catalogs/priorities/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/catalogs/statuses/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/catalogs/statuses/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/configuration/pending-requests/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/configuration/pending-requests/route.ts) | [CU-07](personas-y-accesos.md#cu-07) |
| BFF | [src/app/api/departments/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/departments/route.ts) | [CU-10](personas-y-accesos.md#cu-10) |
| BFF | [src/app/api/graphql/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/graphql/route.ts) | [CU-01](inicio-y-navegacion.md#cu-01) |
| BFF | [src/app/api/my-activity/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/my-activity/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/my-stats/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/my-stats/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/perfil-equipo/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/perfil-equipo/route.ts) | [CU-10](personas-y-accesos.md#cu-10) |
| BFF | [src/app/api/platform/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/b29ea52c21307f21bb49041ba2e8f76fb8080f44/src/app/api/platform/%5B...path%5D/route.ts) | [CU-05](tickets.md#cu-05) |
| BFF | [src/app/api/rbac/roles/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/rbac/roles/route.ts) | [CU-07](personas-y-accesos.md#cu-07) |
| BFF | [src/app/api/technician-events/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/technician-events/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/technician-last-tickets/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/technician-last-tickets/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/technician-stats/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/technician-stats/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/ticket-attachments/[ticketId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-attachments/%5BticketId%5D/route.ts) | [CU-05](tickets.md#cu-05) |
| BFF | [src/app/api/ticket-categories/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-categories/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/ticket-history/[ticketId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-history/%5BticketId%5D/route.ts) | [CU-05](tickets.md#cu-05) |
| BFF | [src/app/api/ticket-priorities/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-priorities/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/ticket-statuses/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-statuses/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/ticket-tag-catalog/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-tag-catalog/route.ts) | [CU-06](tickets.md#cu-06) |
| BFF | [src/app/api/ticket-tags/[ticketId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-tags/%5BticketId%5D/route.ts) | [CU-06](tickets.md#cu-06) |
| BFF | [src/app/api/ticket/[id]/attachments/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/attachments/route.ts) | [CU-05](tickets.md#cu-05) |
| BFF | [src/app/api/ticket/[id]/history/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/history/route.ts) | [CU-05](tickets.md#cu-05) |
| BFF | [src/app/api/ticket/[id]/messages/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/messages/route.ts) | [CU-05](tickets.md#cu-05) |
| BFF | [src/app/api/ticket/[id]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/route.ts) | [CU-05](tickets.md#cu-05) |
| BFF | [src/app/api/tickets/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/tickets/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/tickets/usuario/[userId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/tickets/usuario/%5BuserId%5D/route.ts) | [CU-04](tickets.md#cu-04) |
| BFF | [src/app/api/users/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/users/route.ts) | [CU-07](personas-y-accesos.md#cu-07) |
| BFF | [src/app/api/usuario/[userId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/usuario/%5BuserId%5D/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |
| BFF | [src/app/api/usuario/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/usuario/route.ts) | [CU-02](inicio-y-navegacion.md#cu-02) |

Las rutas de [CU-RH-01](rrhh.md#cu-rh-01) son `/mi-perfil`, `/notificaciones`, `/mi-perfil?campana=...` y `/home/rrhh/formularios/rh-datos`. Las consultas/escrituras `/api/platform/hr/...` pasan por el BFF de plataforma existente; no se añade un manejador independiente. El listado de las 12 entradas del receptor está en [casos del API](https://github.com/EMETRA/api-tickets/blob/68f2223df8324c0ec39dac4e0e521c4ff29a240e/src/platform/platform.hr.controller.ts).

Las rutas de [CU-24](juzgado.md#cu-24) son `/home/juzgado/reportes/juz02`, `GET /api/platform/transit-reprints/N/:numero` y `GET /api/platform/transit-reprints/N/:numero/pdf`, atendidas por el módulo y el BFF de plataforma existentes. No se añade un manejador BFF independiente.

<a id="cobertura"></a>

## Criterios de cobertura

Esta edición contiene **29 casos agrupados**. Las rutas y sus permisos se detallan en el índice de operaciones y en los casos incorporados. Los procesos internos, servicios asíncronos y almacenamiento local se cubren en los casos aunque no expongan HTTP. Las operaciones heredadas se identifican como tales; una ruta conservada en código no implica que deba aparecer habilitada en el catálogo de aplicaciones. Las funciones pendientes no se presentan como implementadas.

Para mantener la cobertura: al añadir o retirar una ruta, resolver, tarea programada o pantalla, actualizar su caso, su fila en este índice, los objetos usados y el diagrama. Si una función depende de otro repositorio, conservar explícito ese límite y actualizar también el contrato del receptor.

Actualización de UX judicial: la recepción muestra los campos solo al disponer de juzgados activos; distingue carga, error y catálogo vacío. La bitácora vacía no muestra una tabla sin filas. Actualizar el estado conserva las solicitudes de resultado incierto para reintentar con la misma identidad.
