# Infraestructura

Bienes y visitas, red y cableado, servidores, contenedores y logs, y aplicaciones vinculadas con GitHub y Oracle.

Código: `src/features/{infraestructura,registros}`. Casos de uso: [CU-11](#cu-11), [CU-12](#cu-12), [CU-13](#cu-13).

<a id="cu-11"></a>

## CU-11 · Consultar bienes, registrar atención y configurar la red

**Actor:** Usuario con permiso de lectura y, para cambios, la acción correspondiente sobre el registro.

**Flujo y resultado**

1. Activos y mantenimiento abre Inventario de bienes automáticamente, con `offset=0`. Buscar por empleado, tarjeta, número, descripción o serie; distinguir ausencia de bienes, metadatos incompletos y error/reintento.
2. Ver ficha abre una ficha técnica existente y autorizada; Crear ficha técnica prepara datos de origen, para completar responsable y características en Tickets. Fichas técnicas consulta únicamente los registros locales, con columnas de inventario, tipo, serie, ubicación y técnico.
3. Mantenimientos y visitas registra trabajos y próximas revisiones. Ubicaciones mantiene el catálogo compartido por bienes y red. Movimientos es la bitácora de una operación autorizada, sin modificar la tarjeta oficial.
4. Red y cableado abre Dispositivos, mostrando inventario, ubicación y puertos. Vincular bien de Activos Fijos abre una búsqueda; seleccionar el bien y completar ubicación/puertos prepara el dispositivo. Las confirmaciones existentes se conservan; después de guardar se cierra la búsqueda y recarga el listado.
5. Conexiones gestiona los puertos de origen/destino y el medio del enlace. Mapa de red visualiza esos mismos dispositivos y conexiones por ubicación; mantiene los controles y autorización de edición del plano.
6. Administrar ubicaciones lleva al único catálogo en Activos y mantenimiento. El parámetro `view` identifica la tarea y el historial permite volver a la pestaña anterior.

```mermaid
flowchart TD
  persona["Persona o equipo"] --> inventario["Inventario filtrado de Activos Fijos"]
  inventario --> ficha["Ficha técnica en Tickets"]
  ficha --> trabajo["Mantenimiento, visita o movimiento documentado"]
  inventario --> dispositivo["Vincular dispositivo: ubicación y puertos"]
  dispositivo --> conexion["Conectar puertos entre dispositivos"]
  conexion --> mapa["Mapa de red de la ubicación"]
  ubicacion["Catálogo único de ubicaciones"] --> ficha
  ubicacion --> dispositivo
```

**Excepciones y alternativas**

- Una versión antigua del API que exige empleado rechaza la carga inicial; comprobar el código compilado y reconstruir desde QA. No cambiar datos ni retirar validaciones para ocultar ese problema.
- Un bien sin detalle de origen se muestra como consulta; no se ofrece crear una ficha incompleta. Se distingue inventario de número de tarjeta.
- Las lecturas cancelan solicitudes obsoletas. Errores y listas vacías no muestran bienes de un alcance anterior.
- No se crean ubicaciones, fichas, puertos, conexiones ni movimientos al consultar. La clase sugerida por descripción se revisa antes de guardar.
- Las referencias privadas no revelan sus nombres en las tablas; el API resuelve etiquetas por lote y aplica el alcance de cada recurso.
- Buscar dentro de un formulario no lo guarda. Crear o modificar mantiene permisos, versiones, idempotencia y confirmaciones del contrato existente.

Implementación: [tareas de activos](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/AssetsWorkspace.tsx), [red](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/NetworkWorkspace.tsx), [vinculación](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/InventoryLinkDialog.tsx), [columnas y nombres](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/platform/resources.ts), [listados](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/ResourceWorkspace/ResourceWorkspace.tsx), [búsqueda de inventario](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/ResourceWorkspace/InventoryPicker.tsx). [Actualización del API y comprobación de versión](https://github.com/EMETRA/api-tickets/blob/e077b221b4efdd01c60b7051331bea6b5392a13d/docs/guia-inventario-activos-fijos.md).

**Objetos y persistencia**

Indirecto: ADMEMETRAIT.TB_TK_ACTIVOS, TB_TK_INTERVENCIONES, TB_TK_MOV_ACTIVOS, TB_TK_RED_DISPOSITIVOS y TB_TK_RED_ENLACES; inventario fuente retenido en ADMEMETRA.

**Contrato y verificación**

[Fuente, permisos y diagnóstico del API](https://github.com/EMETRA/api-tickets/blob/e077b221b4efdd01c60b7051331bea6b5392a13d/docs/guia-inventario-activos-fijos.md). [Prueba de navegador](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/test/integracion/inventario-browser.cjs): carga automática, filtros, paginación, error/reintento, preparación, ausencia de formularios anidados, red, perfil, permisos y móvil con datos ficticios. No se comprobó Oracle institucional desde este entorno.

**Archivos involucrados**

- [InventoryPicker / InventoryCatalog](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/ResourceWorkspace/InventoryPicker.tsx)
- [InventoryWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/ResourceWorkspace/InventoryWorkspace.tsx)
- [ResourceWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/ResourceWorkspace/ResourceWorkspace.tsx)
- [RecordEditor](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/ResourceWorkspace/RecordEditor.tsx)

- [src/app/(dashboard)/espacio/registro/[type]/[id]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/app/%28dashboard%29/espacio/registro/%5Btype%5D/%5Bid%5D/page.tsx)
- [src/features/infraestructura/pantallas/EspacioRed.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/NetworkWorkspace.tsx)
- [src/features/registros/pantallas/PaginaRegistro.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/RecordPage.tsx)

<a id="cu-12"></a>

## CU-12 · Consultar servidores, contenedores y logs observados

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Abrir Estado observado y elegir servidor.
2. Leer snapshot y fecha de actualización.
3. Seleccionar contenedor y métricas.
4. Mostrar líneas de log autorizadas si fueron enviadas.
5. Actualizar sin ejecutar comandos en el servidor.

```mermaid
flowchart TD
  inicio["Abrir Estado observado y elegir servidor"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Leer snapshot y fecha de actualización"]
  control -->|Sí| paso1
  paso2["Seleccionar contenedor y métricas"]
  paso1 --> paso2
  paso3["Mostrar líneas de log autorizadas si fueron enviadas"]
  paso2 --> paso3
  paso4["Actualizar sin ejecutar comandos en el servidor"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Sin líneas de log se informa ausencia de captura.
- Snapshot antiguo no se muestra como lectura en tiempo real.
- El Panel no obtiene por sí mismo acceso al socket Docker.

**Objetos y persistencia**

Indirecto: ADMEMETRAIT.TB_TK_SERVIDORES, TB_TK_CONTENEDORES y TB_TK_OBSERVACIONES; observador Python instalado en cada servidor.

**Archivos involucrados**

- [src/features/infraestructura/servicios/monitoreo.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/platform/monitoring.ts)
- [src/features/infraestructura/pantallas/EspacioMonitoreo.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/MonitoringWorkspace.tsx)

<a id="cu-13"></a>

## CU-13 · Vincular aplicaciones con GitHub y objetos Oracle

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Entrar en Aplicaciones y sistemas con permiso.
2. Consultar fuentes y filtrar owner o esquema.
3. Elegir repositorio, rama u objeto real.
4. Revisar y confirmar vinculación.
5. Recargar la ficha con las referencias guardadas.

```mermaid
flowchart TD
  inicio["Entrar en Aplicaciones y sistemas con permiso"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Consultar fuentes y filtrar owner o esquema"]
  control -->|Sí| paso1
  paso2["Elegir repositorio, rama u objeto real"]
  paso1 --> paso2
  paso3["Revisar y confirmar vinculación"]
  paso2 --> paso3
  paso4["Recargar la ficha con las referencias guardadas"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- GitHub sin credencial muestra configuración pendiente.
- No aceptar identificadores libres como si se hubieran descubierto.
- La operación no crea objetos Oracle ni otorga permisos.

**Objetos y persistencia**

Indirecto: metadatos consultados por api-tickets, GitHub REST y registros TB_TK_APLICACIONES/TB_TK_REPOSITORIOS/TB_TK_ESQUEMAS.

**Archivos involucrados**

- [src/components/organisms/SourceCatalog/SourceCatalog.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/components/client/organisms/SourceCatalog/SourceCatalog.module.scss)
- [src/components/organisms/SourceCatalog/SourceCatalog.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/components/client/organisms/SourceCatalog/SourceCatalog.tsx)
- [src/compartido/plataforma/cliente.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/platform/client.ts)
- [src/features/infraestructura/pantallas/EspacioSistemas.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/SystemsWorkspace.tsx)

## Inventario en Activos y Red

- Activos y visitas / Equipos de Informática: al registrar una ficha puede consultarse la tarjeta por empleado, recorrer sus bienes y seleccionar uno. El número institucional queda fijado; tipo, instalación y responsable se revisan antes de guardar.
- Cableado y red / Dispositivos y enlaces: permite usar un bien de la tarjeta o vincular una ficha existente de Activos. Switch/router/access point son sugerencias revisables. No se inventa la cantidad de puertos.

## Servidores y logs

La ruta `/espacio/infraestructura` mantiene la línea visual del Panel: superficies blancas, bordes suaves y acentos azules. La vista **Monitoreo** separa la selección de servidor y vigencia de la observación, cuatro indicadores de recursos, contenedores y extractos de logs. **Servidores y contenedores** conserva los formularios y fichas del catálogo con las confirmaciones administrativas existentes.

`MonitorServidor` es un organismo reutilizable. Las etiquetas, filtros y mensajes de observaciones están en `src/features/infraestructura/servicios/monitoreo.ts`. Los datos provienen exclusivamente del API; no se simulan tendencias ni se presenta `running` como sinónimo de `healthy`. CPU, memoria y disco muestran la última medición, no una serie histórica; tiempo activo se refiere al servidor. Las mediciones vencidas quedan señaladas. Si falla una actualización se conserva la observación anterior con el aviso de que no confirma el estado actual.

La búsqueda filtra nombre, imagen o versión y puede combinarse con ejecución, atención o detención. **Requieren atención** incluye healthcheck fallido, reinicio y estado `dead`; un contenedor detenido no se considera automáticamente averiado.

Los logs se solicitan con `?logs=1` únicamente después de activar la consulta y si el bootstrap incluye `capabilities.logs`. El API conserva la autoridad sobre permisos y alcance. Los botones **Ver logs** seleccionan el contenedor, sin ejecutar órdenes en el servidor. La selección permanece durante la actualización automática cada minuto y al volver del catálogo. Cambiar de servidor limpia la observación, el extracto y la selección anteriores; se cancelan peticiones pendientes. Una respuesta cancelada no reemplaza al servidor vigente.

El observador debe habilitar cada nombre exacto mediante `logContainers`. La [guía de fuentes reales de api-tickets](https://github.com/EMETRA/api-tickets/blob/QA/docs/plataforma/FUENTES_REALES.md) incluye los comandos de eme02 y cómo actualizar la copia instalada sin tocar sus credenciales, unidades ni contenedores de negocio. El extracto abarca cinco minutos, hasta cien líneas y límites de tamaño. Se diferencian lectura deshabilitada, ausencia de actividad, error y límite alcanzado. Las observaciones anteriores al campo `logsEstado` muestran un mensaje compatible que no supone una causa concreta.

No requiere DDL ni migración: la información adicional queda en el JSON de observaciones existente. El observador y el API pueden actualizarse antes del Panel. El Panel también admite observaciones antiguas.

Validación local: `npm run typecheck`, `npm run test:integracion`, `npm run build -- --webpack` y `node test/integracion/infraestructura-browser.cjs`. La prueba de navegador utiliza el Panel compilado y un backend ficticio; no contacta Oracle, Docker ni servidores institucionales. Verifica filtros, permiso de logs, selección persistente, cambio de servidor, fallo de lectura, medición vencida y anchuras de 1440, 1024 y 390 px.

## Casos y fuentes técnicas

La actualización coordinada de api-tickets/Panel admite búsquedas desde tres caracteres (incluidos seis o el código completo) para buscar casos. Los resultados muestran placa, código, estado y fecha en una tabla adaptada a móvil. El botón «Ver caso» abre únicamente el caso seleccionado, conservando el permiso judicial existente.

En «Aplicaciones y sistemas», administración puede buscar esquemas disponibles en Oracle y repositorios autorizados en GitHub, y vincularlos mediante el editor existente con dos confirmaciones. Los vínculos mantienen sus permisos y alcance; los catálogos globales de fuentes requieren `TICKETS_ADMINISTRAR` también en el API. No se requieren tablas nuevas ni cambios en api-autenticacion.

GitHub necesita una credencial de lectura configurada en eme02; no se guarda en el navegador. La guía completa, comandos y permisos mínimos están en `api-tickets/docs/plataforma/CASOS_Y_FUENTES.md`. El asistente `scripts/plataforma/configurar-github.py` se ejecuta en ese repositorio y no necesita Node en el host.

Pruebas: permisos en API, proxy autenticado, filtros y límites de fuentes, configuración privada, validación de prefijos de tres/seis caracteres y código completo y navegadores con datos ficticios. La conectividad con la organización y la visibilidad institucional de Oracle deben confirmarse en el servidor después de configurar la credencial.

La búsqueda resalta el prefijo y muestra estados legibles. La recepción distingue carga, error y catálogo de juzgados vacío; solo muestra el formulario cuando existe un juzgado activo y selecciona el único disponible, sin guardar automáticamente. La confirmación identifica caso, placa, juzgado y referencia. La bitácora vacía ofrece una explicación y las actuaciones con datos se adaptan a móvil. «Actualizar estado» conserva la identidad de envíos inciertos.

Actualizar api-tickets antes del Panel para habilitar el mínimo de tres caracteres y el código público de búsqueda amplia. Validación local: compilación de producción y Chromium con API simulado, casos de tres/seis caracteres/código completo, vacío, límite, recepción, reintento con requestId estable, resolución y documento independientes.
