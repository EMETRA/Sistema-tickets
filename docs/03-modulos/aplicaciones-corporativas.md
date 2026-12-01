# Aplicaciones corporativas

Consulta de vehículos SAT, manuales, reporte de anulaciones y reporte semanal.

Código: `src/features/{vehiculos,manuales,financiero}`. Casos de uso: [CU-16](#cu-16), [CU-19](#cu-19).

<a id="cu-16"></a>

## CU-16 · Consultar vehículo SAT y manuales o reporte de anulaciones

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Comprobar acceso antes del formulario.
2. Elegir uso y placa o filtros de documento.
3. Enviar consulta y esperar respuesta controlada.
4. Mostrar ficha legible o archivo exportado.

```mermaid
flowchart TD
  inicio["Comprobar acceso antes del formulario"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Elegir uso y placa o filtros de documento"]
  control -->|Sí| paso1
  paso2["Enviar consulta y esperar respuesta controlada"]
  paso1 --> paso2
  paso3["Mostrar ficha legible o archivo exportado"]
  paso2 --> paso3
```

**Excepciones y alternativas**

- Error TLS/WSDL no se presenta como vehículo inexistente.
- Decodificar contenido textual sin inyectar HTML.
- Documento no encontrado no debe abrir un visor aparentemente vacío.

**Objetos y persistencia**

Indirecto: SAT vía api-tickets; manuales y bitácoras en sus fuentes configuradas. No SQL directo.

**Archivos involucrados**

- [src/app/api/MOD07/manual/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manual/route.ts)
- [src/app/api/MOD07/manualesAgrupados/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manualesAgrupados/route.ts)
- [src/app/api/MOD07/manualesCategorias/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manualesCategorias/route.ts)
- [src/app/api/MOD07/manualesDisponibles/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD07/manualesDisponibles/route.ts)
- [src/app/api/MOD08/reporteAnuladosExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD08/reporteAnuladosExcel/route.ts)
- [src/app/api/MOD08/reporteAnuladosResultados/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD08/reporteAnuladosResultados/route.ts)
- [src/app/api/MOD08/reporteAnuladosTipos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD08/reporteAnuladosTipos/route.ts)
- [src/features/vehiculos/pantallas/ConsultaVehiculos/ConsultaVehiculos.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ConsultaVehiculos/ConsultaVehiculos.module.scss)
- [src/features/vehiculos/pantallas/ConsultaVehiculos/ConsultaVehiculos.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ConsultaVehiculos/ConsultaVehiculos.tsx)
- [src/features/vehiculos/pantallas/ConsultaVehiculos/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ConsultaVehiculos/index.tsx)
- [src/features/vehiculos/pantallas/ConsultaVehiculos/tipos.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ConsultaVehiculos/types.tsx)
- [src/features/manuales/pantallas/MOD07/MOD07.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD07/MOD07.module.scss)
- [src/features/manuales/pantallas/MOD07/MOD07.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD07/MOD07.tsx)
- [src/features/manuales/pantallas/MOD07/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD07/index.tsx)
- [src/features/financiero/pantallas/MOD08/MOD08.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD08/MOD08.module.scss)
- [src/features/financiero/pantallas/MOD08/MOD08.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD08/MOD08.tsx)
- [src/features/financiero/pantallas/MOD08/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD08/index.tsx)

<a id="cu-19"></a>

## CU-19 · Guardar y exportar reporte semanal (deshabilitado)

**Estado:** Deshabilitado. Se documenta para mantener la trazabilidad del código y de los datos históricos.

**Actor:** Usuario autenticado, incluido administrador.

**Flujo y resultado**

1. El catálogo no ofrece Reporte semanal informática, Exportar reporte semanal informática ni Reporte Guardado.
2. Un marcador antiguo muestra la pantalla de desuso del Panel.
3. Una llamada directa al resolver semanal es rechazada por el interceptor del API antes de consultar o modificar datos.
4. Los indicadores y reportes vigentes se consultan desde Métricas.

```mermaid
flowchart TD
  entrada["Intento de acceso a un reporte retirado"] --> canal{"Canal"}
  canal -->|Panel| desuso["Mostrar aplicación en desuso"]
  canal -->|API| bloqueo["Rechazar antes de ejecutar el resolver"]
  desuso --> historico["Conservar registros históricos"]
  bloqueo --> historico
```

**Excepciones y alternativas**

- Un permiso antiguo o la administración no reactiva el proceso.
- Desactivar la plataforma general no elude el bloqueo del resolver.
- Los dashboards de Informática se retiran como aplicaciones; sus marcadores dirigen a Métricas. El resolver compartido de indicadores permanece disponible.

**Objetos y persistencia**

Referencias históricas conservadas; este caso no ejecuta nuevas lecturas, escrituras ni exportaciones.

Indirecto: reportes semanales y detalles en ADMEMETRAIT mediante api-tickets.

**Archivos involucrados**

- [src/app/api/MOD01/reporteSemanal/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanal/route.ts)
- [src/app/api/MOD01/reporteSemanalColaboradores/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanalColaboradores/route.ts)
- [src/app/api/MOD01/reporteSemanalExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanalExcel/route.ts)
- [src/app/api/MOD01/reporteSemanalSeguimiento/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reporteSemanalSeguimiento/route.ts)
- [src/app/api/MOD01/reportesSemanales/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD01/reportesSemanales/route.ts)
- [src/views/DashboardCollaborators/DashboardCollaborators.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/DashboardCollaborators/DashboardCollaborators.module.scss)
- [src/views/DashboardCollaborators/DashboardCollaborators.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/DashboardCollaborators/DashboardCollaborators.tsx)
- [src/views/DashboardCollaborators/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/DashboardCollaborators/index.tsx)
- [src/views/DashboardProjects/DashboardProjects.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/DashboardProjects/DashboardProjects.module.scss)
- [src/views/DashboardProjects/DashboardProjects.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/DashboardProjects/DashboardProjects.tsx)
- [src/views/DashboardProjects/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/DashboardProjects/index.tsx)
- [src/views/ExportMOD01/ExportMOD01.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ExportMOD01/ExportMOD01.module.scss)
- [src/views/ExportMOD01/ExportMOD01.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ExportMOD01/ExportMOD01.tsx)
- [src/views/ExportMOD01/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ExportMOD01/index.tsx)
- [src/views/MOD01/MOD01.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD01/MOD01.module.scss)
- [src/views/MOD01/MOD01.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD01/MOD01.tsx)
- [src/views/MOD01/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD01/index.tsx)
- [src/views/SaveMOD01/ExportMOD01/SaveMOD01.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/SaveMOD01/ExportMOD01/SaveMOD01.module.scss)
- [src/views/SaveMOD01/ExportMOD01/SaveMOD01.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/SaveMOD01/ExportMOD01/SaveMOD01.tsx)
- [src/views/SaveMOD01/ExportMOD01/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/SaveMOD01/ExportMOD01/index.tsx)
