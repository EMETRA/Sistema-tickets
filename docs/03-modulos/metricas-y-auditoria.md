# Métricas y auditoría

Métricas, reportes por etiqueta y trazabilidad.

Código: `src/features/{metricas,auditoria}`. Casos de uso: [CU-14](#cu-14).

<a id="cu-14"></a>

## CU-14 · Consultar métricas, reportes por etiqueta y trazabilidad

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Seleccionar periodo y alcance.
2. Consultar indicadores confirmados.
3. Diferenciar tickets de operaciones de aplicaciones.
4. Abrir registros que forman el indicador.
5. Consultar reporte por técnico y etiqueta o auditoría.

```mermaid
flowchart TD
  inicio["Seleccionar periodo y alcance"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Consultar indicadores confirmados"]
  control -->|Sí| paso1
  paso2["Diferenciar tickets de operaciones de aplicaciones"]
  paso1 --> paso2
  paso3["Abrir registros que forman el indicador"]
  paso2 --> paso3
  paso4["Consultar reporte por técnico y etiqueta o auditoría"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Cero eventos no se reemplaza por visitas.
- Indicadores fallidos no se muestran como cero confirmado.
- Actor sin alcance no consulta métricas globales.

**Objetos y persistencia**

Indirecto: ADMEMETRAAUDITORIA.TB_TK_METRICA_EVENTO/TB_TK_AUDITORIA y tickets/etiquetas en ADMEMETRAIT.

**Archivos involucrados**

- [src/features/metricas/servicios/metricas.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/platform/metrics.ts)
- [src/features/tickets/servicios/reportesTicket.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/platform/ticket-reports.ts)
- [src/features/auditoria/pantallas/EspacioAuditoria.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/AuditWorkspace.tsx)
- [src/features/metricas/pantallas/EspacioMetricas.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/MetricsWorkspace.tsx)
- [src/features/tickets/pantallas/ReporteEtiquetaTicket.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/TicketTagReport.module.scss)
- [src/features/tickets/pantallas/ReporteEtiquetaTicket.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/TicketTagReport.tsx)

## Métricas y funciones corporativas

### Cambios visibles

En **Personas y accesos → Funciones corporativas**, la lista de funciones utiliza el mismo selector que perfiles, roles y permisos. Incluye búsqueda, resaltado de selección y contador de seleccionadas/disponibles/mostradas. Su área de opciones tiene una altura máxima de 290 px y desplazamiento interno; el botón Guardar queda fuera de esa área. Buscar oculta las opciones no coincidentes y conserva su selección. Una cuenta de consulta puede buscar y leer, pero no marcar, guardar ni copiar. Se mantienen las dos confirmaciones administrativas.

En **Métricas**, se muestran carga, rango y alcance realmente aplicados, operación y aplicación en el detalle, y un mensaje cuando no hay registros. Los días se consultan completos en la zona de Guatemala. Se rechazan periodos invertidos, fechas inexistentes o más de 366 días. La paginación conserva los filtros de la última consulta, aunque se editen los campos antes de pulsar Consultar. Si falla la actualización se mantienen los resultados anteriores y su periodo; una respuesta anterior no sustituye la de una consulta posterior.

### Origen de los indicadores

La lectura institucional confirmó que la tabla de eventos estaba vacía; las cifras de tickets sí cargaban. El PR coordinado del API conecta las operaciones propias del Panel: consultas SAT, reportes de RRHH/nómina/anulados/semanales y consultas/cambios de funciones corporativas. Se cuentan solo operaciones respondidas correctamente; los catálogos, visitas, fallos y reportes vacíos no se convierten en trabajo realizado. Los reportes cuentan como reportes, no como cada fila revisada.

El registro activo de `SISTEMA_TICKETS` ya está confirmado. Los eventos nuevos pueden tardar un ciclo de reintento de 30 segundos ante una entrega pendiente. Las aplicaciones externas siguen necesitando sus propios eventos confirmados; no se reconstruye el historial previo. Ver `api-tickets/docs/METRICAS_OPERACIONES_PANEL.md` para almacenamiento, idempotencia y diagnóstico. No requiere tablas nuevas.

### Validación

```bash
npm run typecheck
npm run test:integracion
npm run build
node test/integracion/metricas-funciones-browser.cjs
node test/integracion/acceso-formularios-browser.cjs
node test/integracion/modulos-browser.cjs
```

El primer recorrido usa el colector y lector compilados del API con Oracle ficticio y Next/BFF reales. Comprueba cero operaciones por catálogos, consulta y guardado visibles en métricas, 180 funciones sin crecimiento de pantalla, búsqueda sin pérdida de selección, dos confirmaciones, paginación y conservación de resultados ante error, a 1440/1024/390 px. No conecta a los servidores institucionales ni a Oracle real.
