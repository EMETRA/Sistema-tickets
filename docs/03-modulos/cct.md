# CCT

Consultas, notificaciones, cepos, reportes y talonarios de agentes.

Código: `src/features/cct`. Casos de uso: [CU-CCT-ASIG](#cu-cct-asig), [CU-25](#cu-25), [CU-26](#cu-26), [CU-27](#cu-27), [CU-28](#cu-28).

<a id="cu-cct-asig"></a>

## CU-CCT-ASIG · Consultar los talonarios de un agente

**Actor:** Operador con acceso a consultas CCT. **Flujo:** buscar agente → abrir ficha → leer asignaciones por tipo/chapa → recorrer páginas de 50 y consultar intervalo, boleta actual y fechas. No altera talonarios.

**Excepciones:** sin permiso no consulta; tipo ausente se informa como vínculo pendiente; fallo del proveedor permite reintentar. Los metadatos nuevos se conservan como evidencia técnica; no convierten los códigos de incautación en decisiones operativas.

**Objetos de DB:** ADMEMETRA.TB_ASIGNACION_REMISIONES, clave (TIPO_AGENTE,AGENTE,TALONARIO), y catálogo de agentes/empalmes del directorio. En el Panel la relación es indirecta por API.

**Archivos involucrados:** [src/features/cct/pantallas/AsignacionesAgenteCct.tsx](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/src/views/Platform/CctAgentAssignments.tsx), [src/features/cct/pantallas/EspacioCct.tsx](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/src/views/Platform/CctWorkspace.tsx).

<a id="cu-25"></a>

## CU-25 · Consultar y seleccionar registros de CCT

**Actor y precondiciones:** sesión institucional, catálogo CCT y módulo cct-consultas permitido. El bootstrap distingue acceso de consulta y acciones disponibles. **Entrada:** placa/tipo, serie/número o agente; directorios de vehículos, pilotos y agentes con sus filtros propios.

**Flujo:** abrir módulo desde Aplicaciones → CCT → Consultas; elegir tarea; completar filtros y consultar. La interfaz muestra fuente, filas, conteo e importe cuando corresponde. Paginar mantiene los filtros aplicados. Abrir detalle de una remisión muestra infracciones, pagos y observaciones; vehículos muestran cuenta/expedientes. Ante homónimos de pilotos, escoger el código antes de abrir capacitaciones/tarjetones.

```mermaid
flowchart TD
  modulo["Acceso previo al módulo"] --> tarea["Elegir consulta y filtros"]
  tarea --> pagina["Resultados y paginación"]
  pagina --> seleccion["Seleccionar registro exacto"]
  seleccion --> ficha["Detalle privado y acciones permitidas"]
```

**Excepciones:** sin permiso no monta el formulario; error preserva filtros y referencia; vacío muestra mensaje distinto; clave ambigua exige revisión y no abre una escritura. Cambiar de selección cancela la petición anterior.

**Objetos DB a través del API:** EMT_REMISIONES/EMT_VEHICULOS/TB_CEPOS_PMT, remisiones de empresa/instituciones, TB_EMPALME_PLACAS, TB_PILOTOS, capacitaciones/tarjetones, TB_EMPALME_AGENTES y TB_EMPLEADOS. Pagos y demás tablas se documentan en [CU-25 API](https://github.com/EMETRA/api-tickets/blob/6625af9f3b33dba0cb7cf50f62b5d5e85d435f34/casos-de%20uso.md#cu-25).

**Archivos:** [CctWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/src/views/Platform/CctWorkspace.tsx), [CctParts](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctParts.tsx), contratos platform/cct.ts, app-registry y BFF. **Ruta:** /home/cct/consultas/cct-consultas.

### Ampliación de CU-25: solvencia y directorios

La placa consulta todas las fuentes y pendientes al iniciar. Agente/licencia usan historial completo y pagos registrados; licencia admite todos los tipos o uno específico. Las limitaciones de fuentes sin vínculo se muestran de forma explícita. Cada fila abre la ficha con su fuente/serie/número. Los directorios permiten tarjetón, registro de servicio y ficha del agente/vínculos laborales, conservando la selección entre coincidencias. Las asignaciones de remisiones esperan estructura del API. Archivos: CctWorkspace.tsx, CctParts.tsx y platform/cct.ts; rutas de CU-25 más GET /api/platform/cct/agentes/:tipo/:chapa.

<a id="cu-26"></a>

## CU-26 · Revisar y registrar una notificación CCT

**Actor:** capacidad notificar y operador/corte habilitados según API. **Flujo:** desde una remisión sin notificación, escribir nombre y revisar; para placa, preparar antes la vista previa de claves. Confirmar la revisión y aplicar; administración completa las dos confirmaciones comunes. Recargar detalle desde API y conservar las notificaciones anteriores. Esta acción registra nombre/fecha; no envía correo.

```mermaid
flowchart TD
  detalle["Remisión sin notificar"] --> alcance["Individual o vista previa por placa"]
  alcance --> revisar["Nombre y revisión explícita"]
  revisar --> api["Comando autorizado e idempotente"]
  api --> resultado{"¿Confirmado?"}
  resultado -->|Sí| recargar["Actualizar ficha"]
  resultado -->|No| conservar["Conservar datos y referencia"]
```

**Excepciones:** no hay formulario activo si falta permiso/operador/corte; si la clave es ambigua, ya está notificada o cambió el lote, se pide actualizar en lugar de sobrescribir. El nombre se valida también contra bytes de la columna en el servidor.

**Objetos:** EMT_REMISIONES, TB_REMISIONES_EMPRESA, TB_REMISIONES_INSTITUCIONES, operador/control y auditoría/comandos. **Archivos/rutas:** componente Notification en [CctWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/src/views/Platform/CctWorkspace.tsx), platformCommand y POST /api/platform/cct/notificaciones o notificaciones/placa; GET notificaciones/preview. Contrato completo: [CU-26 API](https://github.com/EMETRA/api-tickets/blob/6625af9f3b33dba0cb7cf50f62b5d5e85d435f34/casos-de%20uso.md#cu-26).

<a id="cu-27"></a>

## CU-27 · Gestionar ingreso, pago, liberación e incidencia de cepos

**Actor:** módulo cct-cepos con permiso específico por acción y operador habilitado tras corte. **Flujo de ingreso:** buscar placa, seleccionar vehículo o registrar uno con datos revisados (SAT opcional); capturar obligatoriamente el número del aviso físico, catálogos, chapa, cepo físico y fecha; confirmar revisión e ingresar. **Flujo de acción:** consultar aviso/placa, abrir ficha y escoger solo una transición permitida: C→P, P→L o C→D/R. El importe de daño/robo llega del API y se muestra antes de confirmar. Éxito recarga ficha; error conserva campos y requestId.

```mermaid
flowchart TD
  consultar["Consultar aviso o registrar uno nuevo"] --> ficha["Ficha y disponibilidad efectiva"]
  ficha --> accion{"¿Acción habilitada?"}
  accion -->|Sí| formulario["Datos específicos y revisión"]
  accion -->|No| motivo["Mostrar el motivo antes de completar datos"]
  formulario --> comando["Confirmación y comando idempotente"]
  comando --> estado["Recargar estado o conservar entrada con referencia"]
```

**Excepciones:** la entrada Registrar nuevo cepo permanece visible y bloqueada con requisitos pendientes antes de abrir el formulario. Un aviso repetido devuelve conflicto sin renumerar; se conservan campos para revisar el aviso físico. Un aviso vacío no puede enviarse. El vehículo huérfano conserva antecedente y bloquea generar multa; un estado histórico no editable no presenta botones activos; permiso/operador/chapa/corte faltantes se muestran antes de completar el proceso. Reintento tras pérdida de respuesta recupera el recibo, sin duplicar multa o aviso. Registrar pago no es cobrar ni validar una liquidación bancaria.

**Objetos:** BASEDATOS.TB_CEPOS_PMT/EMT_VEHICULOS/S_VEHICULOS y catálogos; ADMEMETRA.TB_REMISIONES_INSTITUCIONES/TB_EMPALME_AGENTES; SQ_CCT_REMISIONES para multas y trazabilidad propia; el aviso físico no usa secuencia. El trigger conserva sus destinos de bancos y SIAF; el Panel no los escribe.

**Archivos/rutas:** [CctCepos](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctCepos.tsx), [selectores](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctParts.tsx), platformCommand; /home/cct/formularios/cct-cepos y /api/platform/cct/cepos/:id/pago|liberar|danio|robo, cepos/crear, vehiculos/registrar. Reglas: [CU-27 y CU-28 API](https://github.com/EMETRA/api-tickets/blob/6625af9f3b33dba0cb7cf50f62b5d5e85d435f34/casos-de%20uso.md#cu-27).

### Ampliación de CU-27: editar colocación

**Actor y acceso:** CEPOS_EDITAR, operador y corte activos, C sin pago. **Flujo:** consultar por placa/aviso/cepo físico; abrir ficha, Editar colocación, revisar lugar/motivo/delegación/agente/cepo físico/fecha; confirmar y guardar. El API conserva aviso y vehículo. Un fallo mantiene campos y requestId; el reintento idéntico recupera el resultado. **Excepciones:** permiso o habilitación faltantes bloquean antes del proceso; versión vencida, pago o estado posterior exigen recargar/revisar; no se altera una actuación financiera desde este formulario. **Archivos/rutas:** CctEditCepo.tsx, CctCepos.tsx y platformCommand; POST /api/platform/cct/cepos/:id/editar. **Objetos:** TB_CEPOS_PMT y trazabilidad/catálogos del API.

<a id="cu-28"></a>

## CU-28 · Consultar y descargar reportes privados de CCT

**Actor:** permiso REPORTAR y módulo cct-reportes. No requiere operador ni escritura habilitada. **Entrada:** Aplicaciones → CCT → Reportes, con dos tarjetas distintas.

**Flujo operativo:** elegir Reporte operativo de cepos (inicial); seleccionar fecha de colocación, pago registrado o liberación, período inclusivo, estado actual y opcionalmente tipo/chapa del agente colocador. Generar; revisar conteos de todo el resultado y páginas de 50. Desplazar horizontalmente la tabla para ver comprobante y fechas de pago/liberación. PDF y CSV recuperan el resultado completo hasta 2000 avisos; paginar/exportar mantiene los filtros aplicados aunque se haya editado el formulario sin consultar. Ver y descargar el PDF privado. Cerrar revoca su URL Blob. El CSV conserva textos completos y neutraliza fórmulas.

**Flujo de estado de cuenta:** elegir su tarjeta; consultar placa y fuentes, revisar grupos e importes y abrir PDF completo hasta 2000 filas por fuente. Su CSV sigue siendo de página. No se confunde con el reporte operativo de cepos.

```mermaid
flowchart TD
  entrada["Reporte autorizado"] --> tipo{"Elegir reporte"}
  tipo -->|Cepos| filtros["Fecha base, período, estado y agente"]
  filtros --> resultado["Resumen total y páginas de 50"]
  resultado --> formato{"Exportación completa"}
  formato -->|PDF| visor["PDF privado, descargar y cerrar"]
  formato -->|CSV| csv["Todas las filas, textos neutralizados"]
  tipo -->|Estado de cuenta| placa["Placa y fuentes financieras"]
  placa --> grupos["Grupos, totales y PDF o CSV de página"]
```

**Excepciones:** sin REPORTAR no abre el módulo; período inválido o mayor de 366 días se rechaza; exportación operativa mayor de 2000 avisos pide delimitar sin truncar filas. El PDF abre solo si MIME y firma corresponden a PDF. Un fallo conserva filtros y referencia para reintentar. Lugares de más de 240 caracteres se acortan con puntos suspensivos en PDF; el CSV conserva el texto completo. No se publican PDFs por placa. Un pago registrado es el comprobante informado, no liquidación bancaria verificada.

**Objetos:** solo lectura de BASEDATOS.TB_CEPOS_PMT, EMT_VEHICULOS y EMT_CRUCEROS para el reporte operativo; fuentes de CU-25 y proveedores para estado de cuenta. **Archivos:** [CctCepoReport](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctCepoReport.tsx), CctWorkspace.tsx, CctParts.tsx, platform/cct.ts, platform/client.ts y BFF. **Rutas:** /home/cct/reportes/cct-reportes; GET /api/platform/cct/reportes/cepos, /cepos/exportar y /cepos/pdf; /api/platform/cct/reportes y /reportes/pdf para estado de cuenta. Contrato servidor: [CU-29 API](https://github.com/EMETRA/api-tickets/blob/6625af9f3b33dba0cb7cf50f62b5d5e85d435f34/casos-de%20uso.md#cu-29). **Pruebas:** cct.test.cjs y cct-browser.cjs con 51 registros ficticios, paginación, CSV completo, filtros aplicados y recuperación de PDF.

### Ampliación de CU-28: tipo de vehículo y motivo

Los filtros opcionales se seleccionan de catálogos con REPORTAR. La distribución por tipo/motivo resume todos los resultados filtrados; la tabla/PDF/CSV conservan descripciones y pagos/liberaciones. Paginar/exportar mantiene filtros aplicados. Archivos: CctCepoReport.tsx, CctParts.tsx y platform/cct.ts; rutas de CU-28 y GET /api/platform/cct/catalogos?modulo=cct-reportes. Las consultas no habilitan escritura.

La navegación común y las tarjetas compactas conservan los recorridos de permisos, selección, revisión, confirmación y recuperación. Incautaciones, accidentes y asignaciones no se marcan como implementados mientras falta confirmar la estructura del API.

<a id="cct-asignaciones"></a>

## CCT: asignaciones de remisiones del agente

La ficha del agente incorpora talonarios, serie, intervalo/boleta actual, saldo de boletas, estado y fechas, enlazados por tipo de agente y chapa. Se pagina de 50 y conserva la separación de asignaciones entre agentes/tipos. Sin un tipo registrado se informa la falta de relación; no se atribuyen talonarios solo por chapa. Es una consulta de lectura y no modifica boletas ni correlativos.

Los metadatos recibidos confirman las estructuras de incautaciones y tablas candidatas PMT de accidentes. Sus altas/ediciones permanecen pendientes del significado de códigos y de confirmar la familia vigente. No se añaden botones que simulen guardar.

Código verificado: `a235bd0d18472a3d08cafe423e34dcc07e5afdac`. Archivos: [src/features/cct/pantallas/AsignacionesAgenteCct.tsx](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/src/views/Platform/CctAgentAssignments.tsx), [src/features/cct/pantallas/EspacioCct.tsx](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/src/views/Platform/CctWorkspace.tsx).

<a id="cct"></a>

## CCT: arquitectura, configuración y mantenimiento

La aplicación CCT se integra en las rutas dinámicas del catálogo; no añade un login ni acceso directo a Oracle. Tres entradas de [app-registry.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/config/app-registry.ts) montan consultas, gestión de cepos y reportes. El ModuleAccessGate existente debe resolver el permiso **antes** de montar los formularios.

| Archivo | Responsabilidad |
| --- | --- |
| [CctWorkspace.tsx](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/src/views/Platform/CctWorkspace.tsx) | Bootstrap de disponibilidad, pestañas de consultas/directorios, resultados, detalle, notificación y reporte PDF |
| [CctCepos.tsx](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctCepos.tsx) | Consulta de avisos, selección/alta de vehículo e ingreso; formularios separados según estado y permiso |
| [CctEditCepo.tsx](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctEditCepo.tsx) | Edición de colocación, revisión, confirmaciones, conservación de datos y recibo estable |
| [CctParts.tsx](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctParts.tsx) | Ficha, tabla, paginación y selector de catálogo con búsqueda y páginas |
| [CctCepoReport.tsx](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctCepoReport.tsx) | Reporte operativo, filtros aplicados, resumen/página, CSV completo y visor privado con recuperación |
| [CctWorkspace.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/views/Platform/CctWorkspace.module.scss) | Tarjetas, rejillas adaptables, revisión de acción y visor coherentes con los tokens del Panel |
| [platform/cct.ts](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/src/platform/cct.ts) | Contratos de filas/páginas/capacidades, etiquetas, URLSearchParams, CSV y hora civil de Guatemala |
| [platform/client.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/platform/client.ts) | Bearer, error con referencia, binario permitido del PDF y comando estable con requestId/confirmación |

### Interacción y nomenclatura

Los alias de lectura Oracle se mantienen en mayúsculas; los campos de comandos usan camelCase. Fuente, serie y número se conservan juntos; no convertir placa ni IDs a Number. Las fechas civiles del cepo se presentan sin reinterpretar como UTC. Los importes de multa vienen de la ficha del API. La interfaz no elige el valor de la sanción.

No se consulta una placa vacía al entrar. Los filtros aplicados se guardan separados del formulario editado: paginar o abrir el detalle utiliza la consulta que produjo el resultado. AbortController cancela consultas anteriores para evitar mostrar una ficha que llegó tarde. Los selectores de catálogo cargan 50 opciones, permiten buscar/cargar más y conservan la opción seleccionada al cambiar la búsqueda.

En **Formularios → Gestión de cepos**, **Registrar nuevo cepo** permanece visible con un listado de permiso, operador vinculado, registro habilitado y corte confirmado. Si falta alguno, el botón está deshabilitado y no se monta el formulario. Al ingresar se exige el **número de aviso físico**; el API conserva su valor numérico y devuelve conflicto si existe. Nunca generarlo automáticamente ni sustituirlo al fallar. El almacenamiento Oracle NUMBER normaliza ceros iniciales.

En **Reportes**, dos tarjetas separan **Reporte operativo de cepos** (inicial) y **Estado de cuenta por placa**. El primero usa fecha base de colocación/pago/liberación, período inclusivo de Guatemala de hasta 366 días, estado actual y tipo/chapa del agente colocador opcionales. No consulta al montar: el usuario genera el reporte. El resumen cubre todas las filas filtradas y la pantalla pagina 50; PDF y CSV exportan el conjunto completo hasta 2000, con rechazo explícito de un exceso. Paginar/exportar usa los filtros aplicados aunque el formulario se haya editado sin consultar. La tabla ofrece desplazamiento horizontal y foco de teclado para mantener legibles sus columnas. El PDF acorta lugares de más de 240 caracteres con puntos suspensivos; CSV conserva el texto completo. El estado de cuenta conserva sus grupos financieros y CSV de página.

Antes de una escritura se revisan disponibilidad/estado y datos obligatorios; una casilla confirma la revisión y se reinicia al editar los datos. La operación de administración conserva las dos confirmaciones comunes. Un error mantiene los datos y muestra referencia; un reintento idéntico reutiliza requestId, incluso si la primera respuesta se perdió. No desactivar esa persistencia para resolver un error visual.

### Rutas y configuración

| Ruta del Panel | API privado |
| --- | --- |
| /home/cct/consultas/cct-consultas | /api/platform/cct/bootstrap, remisiones/detalle, vehiculos, pilotos, agentes, notificaciones |
| /home/cct/formularios/cct-cepos | /api/platform/cct/cepos, vehiculos/referencias, catalogos y comandos de cepo |
| /home/cct/reportes/cct-reportes | /api/platform/cct/reportes/cepos, cepos/exportar y cepos/pdf; reportes y reportes/pdf para estado de cuenta |

El BFF permite el segmento cct sobre el origen fijo configurado por GRAPHQL_ENDPOINT y conserva Bearer, confirmación, errores y respuestas privadas. Solo las dos rutas PDF de CCT están permitidas como binarias en el cliente; se validan MIME application/pdf y firma %PDF- antes de abrirlas; no abrir cualquier respuesta HTML/binaria como si fuera una consulta. El Panel requiere su flag de plataforma habitual; los flags CCT, SQL y reglas se configuran en api-tickets.

Persistencia y propietarios: [manual API](https://github.com/EMETRA/api-tickets/blob/6625af9f3b33dba0cb7cf50f62b5d5e85d435f34/manual-t%C3%A9cnico.md#cct). Tablas de negocio y trigger permanecen en Oracle; tablas propias de operador/control y recibos/auditoría las administra el API. El Panel no guarda datos corporativos como fuente oficial.

### Preparación y pruebas

El reporte operativo solo necesita REPORTAR y módulo activo; puede usarse con las escrituras apagadas y sin operador. No requiere SQL nuevo. La activación de escrituras requiere catálogo/privilegios/operadores y el corte descrito en [guía del API](https://github.com/EMETRA/api-tickets/blob/c30f7d0b19e1db158483cc7053a70ac07f4814a2/sql/cct/README.md). El anterior puede seguir atendiendo durante la comparación de lecturas. Después se detiene, se inicializa el correlativo de multas de daño/robo y se habilitan las escrituras del nuevo; no son dos escritores concurrentes.

[Test de integración](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/test/integracion/cct.test.cjs) verifica tipos, CSV y BFF privado. [Recorrido Chromium](https://github.com/EMETRA/Sistema-tickets/blob/a235bd0d18472a3d08cafe423e34dcc07e5afdac/test/integracion/cct-browser.cjs) usa servicios locales ficticios, sesión de prueba y [PDF ficticio](https://github.com/EMETRA/Sistema-tickets/blob/56366222ec5da0e18071a51c24e80b6d0a1ca89d/test/fixtures/cct-estado-cuenta.pdf). Tras compilar, ejecutar `node test/integracion/cct-browser.cjs` con Chromium/Playwright disponibles. Usa puertos 3791/3792 y guarda capturas en /tmp/cct-expanded-browser. Cubre permisos antes de abrir, detalle, homónimos, notificación, pago recuperable, liberación, daño, entrada de alta visible pero bloqueada sin preparación, aviso físico obligatorio, reporte por fecha/estado/agente, páginas, CSV completo de 51 avisos, filtros aplicados estables, recuperación de PDF y estado de cuenta separado en 1440/1024/390 px. No sustituye la aceptación sobre Oracle, SAT o permisos institucionales.

### Ampliación operativa y diseño compacto de CCT

La navegación común enlaza Solvencia, Vehículos, Pilotos, Agentes, Cepos y Reportes; cada destino conserva su ModuleAccessGate y el permiso del API. Los enlaces de directorio usan `vista` con una lista fija de valores. El API informa fuentes sin relación mediante `limitaciones`; la interfaz no transforma esa cobertura pendiente en cero resultados.

Solvencia inicia con todas las fuentes y pendientes por placa. Agente/licencia cambian a historial completo; la selección no permite reducir ese alcance accidentalmente. La licencia acepta tipo opcional. Las filas conservan su fuente para abrir la ficha correcta aunque los números coincidan. Se presentan pagos registrados y se mantiene su información en CSV/PDF; no se certifica liquidación bancaria.

El directorio identifica registro/servicio separado de asociación; pilotos busca por código o tarjetón y requiere seleccionar entre coincidencias. La ficha del agente incorpora datos principales y vínculos laborales; las asignaciones esperan la estructura confirmada del API. Cepos inicia por placa y ofrece aviso/cepo físico. El registro comparte la cabecera de consulta y los requisitos pendientes se despliegan. CctEditCepo.tsx corrige colocación C sin pago mediante versión y recibo estables, conservando aviso y vehículo.

Los filtros y fichas usan espacios más compactos, valores presentes y tablas legibles. CctPicker carga opciones al entrar; su búsqueda avanzada queda en un desplegable y conserva el código actual aunque no venga en la primera página. Reportes usa selectores opcionales de tipo de vehículo/motivo y muestra distribución del conjunto completo. Los catálogos usan REPORTAR, no el permiso de crear cepos.

Incautaciones y accidentes no tienen todavía botones o formularios publicados: el API espera estructura, claves, reglas y disparadores. El alcance por área está en la [matriz del API](https://github.com/EMETRA/api-tickets/blob/c30f7d0b19e1db158483cc7053a70ac07f4814a2/docs/cct/ALCANCE.md). No crear pantallas con acciones simuladas para representar esa integración pendiente.
