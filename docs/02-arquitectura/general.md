# Visión general

<a id="orientacion"></a>

## Propósito y límites

Panel web institucional para solicitar y atender tickets, consultar aplicaciones y administrar equipos, activos, red, sistemas, servidores, accesos y métricas. La interfaz administra capacidades del actor efectivo, no solo el nombre del perfil. No accede directamente a Oracle: las reglas y datos persistentes pertenecen a api-tickets y api-autenticacion.

<a id="arquitectura"></a>

## Arquitectura y dependencias

`next 16.1.6`, `react 19.2.3`, `graphql ^16.13.1`.

Next App Router separa páginas/layouts de componentes cliente. Cada área de negocio vive en `src/features/<área>` (pantallas, componentes, hooks y servicios); los manejadores `src/app/api` actúan como BFF del mismo origen, conservan autenticación y filtran rutas de destino. `src/compartido/plataforma` proporciona cliente, contexto, navegación, fechas y políticas de presentación. Los módulos corporativos heredados se integran mediante un puente con comprobación de acceso. Los componentes reutilizables y SCSS Modules comparten lenguaje visual, sin sustituir permisos del servidor.

```mermaid
flowchart LR
  navegador["Navegador: vistas y componentes"] --> bff["Next BFF /api"]
  bff --> tickets["api-tickets GraphQL y platform"]
  bff --> auth["api-autenticacion"]
  tickets --> oracle["Oracle por dominio"]
  errores["Captura saneada de errores"] --> bff
```

<a id="datos"></a>

## Datos y transacciones

Sin DataSource ni SQL Oracle directo. api-tickets persiste tickets/plataforma en ADMEMETRAIT, accesos en ADMEMETRAIDENTIDAD y auditoría/métricas en ADMEMETRAAUDITORIA; Auth administra ADMAUTEMETRA. RRHH y nómina permanecen en ADMINSIAF. El estado React/Zustand/contextos es estado de cliente, no evidencia de commit. Los casos señalan fuentes remotas para localizar el cambio del backend correcto.

Cada caso detalla las tablas de su recorrido. El índice de persistencia distingue entidades mapeadas y referencias literales: una entidad de referencia no implica autorización de escritura. Conservar nombres entrecomillados y capitalización cuando el DDL los use. Usar binds para valores y listas validadas para identificadores; el esquema autenticado no sustituye al propietario de cada dominio.

<a id="inventario-institucional"></a>
### Personal, activos y red: navegación por tarea

| Entrada | Finalidad | Vistas |
| --- | --- | --- |
| Personal y equipos | Personas y organización del trabajo | Personal de RRHH (administración), equipos de trabajo, responsabilidades |
| Activos y mantenimiento | Bienes y su atención técnica | Inventario de bienes, fichas técnicas, mantenimientos/visitas, ubicaciones, movimientos |
| Red y cableado | Dispositivos y enlaces físicos/lógicos | Dispositivos, conexiones, mapa de red |

[WorkspaceNavigation](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/WorkspaceNavigation.tsx) usa `?view=` y el historial del navegador, con selección válida según permisos. [AssetsWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/AssetsWorkspace.tsx), [OrganizationWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/OrganizationWorkspace.tsx) y [NetworkWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/NetworkWorkspace.tsx) definen las tareas de cada espacio. `RutaPlataforma` los envuelve en Suspense por la lectura de parámetros de búsqueda.

El acceso antiguo `/equipo` redirige al espacio de organización cuando el usuario tiene ese módulo disponible; el menú elimina esa entrada duplicada. Si no dispone del módulo conserva su directorio heredado autorizado. Los perfiles individuales `/equipo/:id` mantienen su URL y ofrecen Perfil/Bienes asignados. [SystemLayout](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/templates/SystemLayout/SystemLayout.tsx) conserva el runtime de permisos y las vistas de presentación existentes.

El personal administrativo carga desde `/organization/people`, sin preparar la sincronización. [OrganizationSync](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/OrganizationSync.tsx) queda como acción desplegable dentro de Equipos de trabajo; conserva vista previa, conflictos y dos confirmaciones. El directorio no crea cuentas ni membresías. Los enlaces Ver bienes llevan al inventario canónico con `empleado`, `equipoId` o `usuarioId`; el API resuelve la relación institucional. No confundir ID del Panel con código de empleado ni deducir vínculos por nombre.

[ResourceWorkspace](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/ResourceWorkspace/ResourceWorkspace.tsx) muestra registros técnicos con las columnas de [resources.ts](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/platform/resources.ts), en lugar de repetir estado/equipo/fecha para todos los tipos. `labels` contiene los nombres autorizados resueltos por el API; los UUID no se presentan como descripciones. En estas tablas el nombre abre el detalle, sin otra acción duplicada. Las descripciones y encabezados de directorio aparecen una sola vez.

El inventario oficial es de solo lectura. Crear ficha técnica copia referencia, número, serie y modelo, y requiere completar los datos técnicos; no cambia tarjetas. Buscar un bien desde un formulario es una acción explícita, sin formularios anidados. Red utiliza [InventoryLinkDialog](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/InventoryLinkDialog.tsx) para vincular un bien y completar ubicación/puertos; al guardar, cierra la búsqueda y recarga los dispositivos. El mapa usa los mismos dispositivos y conexiones. Las ubicaciones se mantienen únicamente en Activos y mantenimiento; Red ofrece un enlace a ese catálogo compartido.

Actualizar primero api-tickets y después Panel. El error inicial observado con `offset=0` se diagnosticó leyendo el compilado del contenedor: seguía instalada una versión del API que exigía empleado. [Guía de actualización y comprobación](https://github.com/EMETRA/api-tickets/blob/e077b221b4efdd01c60b7051331bea6b5392a13d/docs/guia-inventario-activos-fijos.md). No requiere migración ni variables nuevas.

Pruebas: [navegación y presentación de valores](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/test/integracion/navegacion-inventario.test.cjs), [recorridos de navegador](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/test/integracion/inventario-browser.cjs) y [sincronización RRHH](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/test/integracion/equipos-rrhh-browser.cjs). Incluyen persona sin cuenta, filtros, historial, autorización, confirmaciones, conflictos, dispositivo nuevo, conexiones, mapa y móvil con datos ficticios.

## Espacio de trabajo (plataforma)

El [calendario semanal y la navegación de Personas y accesos](../03-modulos/calendario.md) detallan las vistas, las relaciones y la preparación del permiso administrativo inicial.

- Átomos existentes de botones, texto, iconos y formularios; conserva colores y tipografía institucionales.
- Moléculas PageHeading, MetricCard y PlatformField; la búsqueda global es la paleta (⌘K).
- Organismos ResourceWorkspace, RecordEditor, RecordDetail, RecordFiles y AdministrativeConfirmation.
- Plantillas SystemLayout, AccessLayout, ModuleWorkspace y PlatformPage.
- Los formularios utilizan metadatos tipados del API; permisos y visibilidad se verifican de nuevo en el servidor. Ocultar un botón no concede ni sustituye autorización.
- El inicio adapta prioridades a administrador, jefatura, asignación, técnico, desarrollo, DevOps y usuario. Son responsabilidades/permisos, sin inventar roles de autenticación por el cargo mostrado.
- Las fichas tienen URL propia `/espacio/registro/[type]/[id]`, documentos e historial. La búsqueda interna devuelve únicamente registros autorizados.

## Nomenclatura y estructura

La estructura de carpetas está en [estructura.md](estructura.md) y la convención de nombres en [CONTRIBUTING](../../CONTRIBUTING.md#5-convenciones). Para modificar un comportamiento: localizar su caso en [03-modulos](../03-modulos/README.md), seguir sus entradas hasta el servicio, cambiar contrato y validación juntos, y no trasladar reglas de autorización a controles visuales. Campos de solo lectura no deben parecer editables; los formularios conservan lo escrito ante un error y muestran el permiso denegado antes de pedir una selección larga.
