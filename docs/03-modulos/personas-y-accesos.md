# Personas y accesos

Personas, perfiles, roles, permisos, funciones corporativas y equipos de trabajo.

Código: `src/features/{personas,accesos}`. Casos de uso: [CU-07](#cu-07), [CU-08](#cu-08), [CU-10](#cu-10).

<a id="cu-07"></a>

## CU-07 · Administrar personas, perfiles, roles y permisos

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Entrar con capacidades administrativas.
2. Navegar usuarios, perfiles, roles, módulos y permisos.
3. Consultar y revisar el cambio de acceso.
4. Confirmar comando y refrescar acceso efectivo.
5. Tramitar solicitud o provisión cuando corresponda.

```mermaid
flowchart TD
  inicio["Entrar con capacidades administrativas"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Navegar usuarios, perfiles, roles, módulos y permisos"]
  control -->|Sí| paso1
  paso2["Consultar y revisar el cambio de acceso"]
  paso1 --> paso2
  paso3["Confirmar comando y refrescar acceso efectivo"]
  paso2 --> paso3
  paso4["Tramitar solicitud o provisión cuando corresponda"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- actor.admin falso no se corrige cambiando solo el menú.
- Error del catálogo no habilita acciones.
- Concesión de aplicación no otorga privilegios Oracle.

**Objetos y persistencia**

Indirecto: ADMAUTEMETRA, ADMEMETRAIDENTIDAD.TB_TK_USUARIO_ROL/TB_TK_USUARIO_PERM y solicitudes/confirmaciones de plataforma.

**Archivos involucrados**

- [src/app/(dashboard)/config/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/config/page.tsx)
- [src/app/(dashboard)/usuarios/[id]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/usuarios/%5Bid%5D/page.tsx)
- [src/app/(dashboard)/usuarios/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/usuarios/page.tsx)
- [src/app/api/configuration/pending-requests/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/configuration/pending-requests/route.ts)
- [src/app/api/rbac/roles/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/rbac/roles/route.ts)
- [src/app/api/users/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/users/route.ts)
- [src/views/Configuration/Configuration.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Configuration/Configuration.module.scss)
- [src/views/Configuration/Configuration.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Configuration/Configuration.tsx)
- [src/views/Configuration/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Configuration/index.tsx)
- [src/features/accesos/pantallas/EspacioAcceso.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/AccessWorkspace.tsx)
- [src/views/Users/Users.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Users/Users.module.scss)
- [src/views/Users/Users.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Users/Users.tsx)
- [src/views/Users/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Users/index.tsx)

<a id="cu-08"></a>

## CU-08 · Consultar y modificar funciones corporativas autorizadas

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Comprobar permiso antes del formulario.
2. Cargar empresas, usuarios y aplicaciones.
3. Consultar funciones de la selección.
4. Editar dentro de un contenedor de lista limitado.
5. Guardar o confirmar copia entre usuarios.

```mermaid
flowchart TD
  inicio["Comprobar permiso antes del formulario"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Cargar empresas, usuarios y aplicaciones"]
  control -->|Sí| paso1
  paso2["Consultar funciones de la selección"]
  paso1 --> paso2
  paso3["Editar dentro de un contenedor de lista limitado"]
  paso2 --> paso3
  paso4["Guardar o confirmar copia entre usuarios"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Catálogos fallidos ofrecen reintento sin borrar la selección.
- Lista larga no debe extender la página sin control.
- Copiar todas las aplicaciones requiere advertencia de alcance.

**Objetos y persistencia**

Indirecto: ADMINSIAF.TB_EMPRESA, TB_ASIGNA_USUARIOS, TB_APLICACIONES, TB_FUNCIONES y TB_FUNCIONES_POR_USUARIOS mediante api-tickets.

**Archivos involucrados**

- [src/app/api/MOD06/aplicaciones/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/aplicaciones/route.ts)
- [src/app/api/MOD06/empresas/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/empresas/route.ts)
- [src/app/api/MOD06/permisos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/permisos/route.ts)
- [src/app/api/MOD06/usuarios/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD06/usuarios/route.ts)
- [src/features/accesos/pantallas/MOD06/MOD06.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD06/MOD06.module.scss)
- [src/features/accesos/pantallas/MOD06/MOD06.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD06/MOD06.tsx)
- [src/features/accesos/pantallas/MOD06/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD06/index.tsx)

<a id="cu-10"></a>

## CU-10 · Consultar personal y administrar equipos de trabajo

**Actores:** Administración para el directorio institucional y sincronización; usuarios con permisos de organización para sus equipos y responsabilidades.

**Flujo y resultado**

1. Abrir Personal y equipos. Administración ve automáticamente Personal de RRHH, incluidos empleados activos sin cuenta o con nombre de unidad pendiente.
2. Buscar por persona, código, puesto o unidad; filtrar y paginar. Abrir el perfil cuando existe una cuenta habilitada inequívoca o Ver bienes para ir al inventario filtrado por empleado.
3. Equipos de trabajo consulta grupos de personas; el nombre abre su ficha y desde allí se puede ir al inventario del equipo.
4. Responsabilidades permite filtrar el equipo y gestionar funciones de miembros con cuenta. El formulario comienza con el equipo elegido.
5. Sincronizar equipos desde RRHH se despliega dentro de Equipos de trabajo. Consultar cambios presenta unidades y diferencias; confirmar conserva las dos confirmaciones administrativas. Un conflicto mantiene la vista previa y requiere actualizarla.
6. El acceso antiguo Equipo redirige a este espacio cuando está autorizado. No aparece una segunda entrada para el mismo directorio; los usuarios sin el módulo conservan su directorio heredado permitido.

```mermaid
flowchart TD
  inicio["Personal y equipos"] --> tarea{"Finalidad"}
  tarea -->|Personas| directorio["Leer empleados sin preparar cambios"]
  directorio --> perfil["Perfil o inventario por empleado"]
  tarea -->|Equipos| equipo["Ficha del equipo y alcance"]
  equipo --> bienes["Inventario filtrado por equipo"]
  tarea -->|Responsabilidades| miembro["Equipo y función de cada miembro"]
  equipo --> sincronizar["Acción administrativa: consultar cambios RRHH"]
  sincronizar --> confirmar["Dos confirmaciones y verificación de vigencia"]
```

**Excepciones y alternativas**

- Sin cuenta en Tickets no se ofrece un perfil ni se concede acceso, pero los bienes se consultan por código de empleado si el actor está autorizado.
- Unidades sin catálogo vigente muestran código/nombre pendiente; no usan nombres antiguos ni generan jefaturas automáticamente.
- Cuenta con varios vínculos no abre un perfil elegido arbitrariamente.
- Accesos al sistema se gestionan en Personas y accesos; una responsabilidad de equipo no reemplaza esos permisos.
- Lectura del personal, vista previa y aplicación son operaciones distintas; abrir la pantalla no ejecuta cambios.

Implementación: [directorio y tareas](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/OrganizationWorkspace.tsx), [sincronización](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/OrganizationSync.tsx), [personal](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/components/client/organisms/OrganizationPeople/OrganizationPeople.tsx), [compatibilidad Equipo](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Team/Team.tsx), [perfil y bienes asignados](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Profile/Profile.tsx).

**Objetos y persistencia**

Indirecto: ADMINSIAF.TB_EMPLEADOS, TB_ASIGNACION_PROGRAMATICA y TB_UNIDADES_P; equipos y miembros de ADMEMETRAIT.

**Archivos involucrados**

- [src/app/(dashboard)/equipo/[id]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/app/%28dashboard%29/equipo/%5Bid%5D/page.tsx)
- [src/app/(dashboard)/equipo/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/app/%28dashboard%29/equipo/page.tsx)
- [src/app/api/departments/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/app/api/departments/route.ts)
- [src/app/api/perfil-equipo/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/app/api/perfil-equipo/route.ts)
- [src/features/personas/pantallas/EspacioOrganizacion.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Platform/OrganizationWorkspace.tsx)
- [src/views/Team/Team.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Team/Team.module.scss)
- [src/views/Team/Team.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Team/Team.tsx)
- [src/views/Team/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/db60d821fdbc9b5e2cee31f98cc7422626a4ff22/src/views/Team/index.tsx)

## Personal de RRHH y acceso previo a formularios

### Equipos y responsables

En `/espacio/organizacion`, Informática usa **Preparar desde RRHH**. La vista previa incluye todo el personal activo aunque aún no tenga cuenta de Tickets. El listado permite buscar por nombre, código, puesto o unidad; filtrar personas sin cuenta o con unidad pendiente, y paginar de 25 en 25. Los nombres y puestos proceden de RRHH.

Si falta una unidad, muestra su código y **Nombre pendiente**, conserva las asignaciones anteriores de esa persona y permite revisar el resto. Un nombre de puesto no concede permisos ni crea una cuenta. Para que una persona se incorpore como miembro necesita una cuenta habilitada vinculada por empresa y código de empleado. Se avisa si la cuenta que consulta no tiene ese vínculo.

La generación conserva sus dos confirmaciones, la comprobación de la huella y el historial. Un cambio en RRHH entre preparación y confirmación devuelve conflicto; se conserva la vista previa para revisarla y prepararla nuevamente.

En la base QA comprobada, la asignación programática devuelve 11 códigos de unidad de 2026 para 1,142 empleados; el catálogo de nombres de la empresa 97 solo tiene años hasta 2018. Falta obtener el catálogo vigente, previsto para la siguiente revisión. Mientras tanto, el personal se puede consultar con unidad pendiente; no se inventan equipos ni se copian nombres históricos. El API incluye `sql/tickets/qa/diagnostico_equipos_rrhh.sql`, de solo lectura, para comprobar la cobertura después de la carga. No se requiere migrar empleados de ADMINSIAF.

### Formularios y acciones

La página no monta el formulario ni sus peticiones de catálogos hasta comprobar acceso con el API. Presenta espera, falta de permiso o un reintento si no pudo verificarlo. Las rutas directas también pasan por esa comprobación; la API continúa validando cada operación.

En **Personas y accesos → Funciones corporativas**, quien solo puede consultar no ve las opciones de guardar/copiar ni puede cambiar casillas. El catálogo del API filtra los módulos con la misma política. Los procesos que necesitan registrar exigen INSERTAR al entrar; ya no se ofrece un formulario que solo fallaría al ejecutarlo.

### Verificación local

```bash
npm run typecheck
npm run test:integracion
npm run build
node test/integracion/acceso-formularios-browser.cjs
node test/integracion/equipos-rrhh-browser.cjs
node test/integracion/modulos-browser.cjs
```

Los recorridos usan Next/BFF compilados, servicios y datos ficticios en loopback. Chromium comprueba acceso denegado antes de mostrar campos o llamar a catálogos, fallo de comprobación y reintento, revocación, solo lectura, personal sin cuenta, paginación, tamaños de pantalla y las dos confirmaciones de generación. No conectan a Oracle ni a los servidores institucionales.

## Visor, accesos y equipos de RRHH

### Navegación

- **Mis tickets → detalle o vista rápida → Archivos:** abre el visor dentro del ticket; también funciona desde los adjuntos de la conversación. Incluye imágenes, PDF, texto, descarga y reintento. Escape cierra el visor y conserva la vista rápida del ticket que lo abrió.
- **Personas y accesos → Funciones corporativas:** reúne la asignación por aplicación de Informática con Usuarios, Perfiles, Roles, Módulos, Permisos y Solicitudes. El enlace anterior `/home/informatica/permisos/mod06` redirige a `/espacio/accesos?tab=corporate`.
- **Más herramientas → Equipos y responsables → Preparar desde RRHH:** muestra unidades, empleados, cuentas habilitadas y cambios previstos. **Aplicar generación de equipos** conserva las dos confirmaciones administrativas.

Las funciones corporativas mantienen sus autorizaciones y su fuente actual; tener administración de Tickets no sustituye las reglas de esas aplicaciones. Un usuario autorizado para MOD06 puede entrar a esa pestaña, pero no obtiene acceso a los catálogos administrativos de Tickets. Las solicitudes siguen disponibles según su alcance habitual.

### Equipos y puestos

La agrupación utiliza `PARTIDA_PRESP.DESC_UNIDAD`, identificada por empresa/unidad; no usa el centro de costo ni la dirección domiciliaria del empleado. Los puestos quedan visibles en la vista previa y en la ficha del miembro.

Los miembros generados nuevos reciben MIEMBRO. Las jefaturas, técnicos, desarrolladores, asignadores y otras funciones se revisan en la ficha. El texto de un puesto no concede permisos. Al cambiar el puesto de una membresía generada se requiere revisar esas responsabilidades nuevamente.

Los empleados sin cuenta habilitada se cuentan y sus unidades se incluyen. Se incorporarán como miembros al repetir la generación después de habilitar su cuenta. Un traslado inactiva la membresía generada anterior sin borrar su historial; las membresías manuales se conservan. El proceso es bajo solicitud administrativa, sin tareas programadas ni consultas automáticas de RRHH al entrar al panel.

### Actualización y DB

Actualizar **api-tickets y Sistema-tickets de forma coordinada**, conservando los montajes existentes. Los adjuntos dejan de abrirse mediante URL pública y pasan al endpoint autenticado. La versión anterior del frontend no es compatible con ese cambio del API.

No hacen falta tablas ni columnas nuevas para esta entrega. Los empleados permanecen en ADMINSIAF; el origen derivado se guarda en el JSON de los equipos y miembros existentes. La guía del API `docs/VISOR_Y_EQUIPOS_RRHH.md` explica claves, configuración y controles de sincronización.

### Pruebas reproducibles

```bash
npm run typecheck
npm run test:integracion
npm run build -- --webpack
node test/integracion/tickets-aplicaciones-browser.cjs
node test/integracion/equipos-rrhh-browser.cjs
node test/integracion/modulos-browser.cjs
```

Los recorridos de navegador requieren Chromium local (`/usr/bin/chromium`) y el build del panel. El recorrido de módulos también necesita api-tickets compilado para verificar el contrato GraphQL real; `TICKETS_API_SOURCE` permite señalar su ubicación.

Todo se ejecuta con datos ficticios en loopback, sin Oracle ni servicios institucionales. Las capturas se escriben en `QA_SCREENSHOT_DIR` cuando se proporciona. Se verifican errores/reintentos, preservación de datos, navegación, descarga, texto escapado, diálogos anidados, tamaños 1440/1024/390, permisos y las dos confirmaciones del lote.

## Corrección de catálogos, nómina e incidencias

El catálogo de funciones corporativas ahora muestra qué catálogo falló y su referencia; permite reintentar conservando la selección. La empresa 97 queda seleccionada inicialmente. El API corrige la referencia a SIGLAS, columna que no existe en ADMINSIAF.TB_EMPRESA.

Visa Nóminas exige un permiso efectivo en el API; no se autoriza por el nombre del perfil ni por mostrar la pantalla. El formulario pide códigos de empresa y maestro de nómina. Si la consulta no contiene empleados, informa el resultado y no descarga un Excel solo con encabezados.

Los fallos inesperados de consultas y ejecución se reportan a Incidentes de aplicaciones. Los errores Oracle del API llevan una referencia correlacionable; el Panel conserva esa referencia sin emitir una segunda incidencia por el mismo fallo. Los errores JavaScript y de renderizado también se reportan con datos mínimos, sin mensajes libres que pudieran contener información personal.

Las incidencias se agrupan por operación y códigos, y la ficha muestra el contador y las fechas. Solo las ven usuarios con permisos de incidencias dentro del equipo receptor. Los rechazos por falta de permisos y las consultas sin resultados se tratan como resultados esperados.

La guía completa de configuración está en **api-tickets: `docs/PERMISOS_E_INCIDENCIAS_QA.md`**. Requiere:

1. Ejecutar en BDSAL los scripts `06_admin_pruebas_usuario.sql` y `07_aplicaciones_incidencias.sql` de api-tickets, revisando usuario y equipo.
2. Preparar la credencial del emisor con `scripts/plataforma/preparar-incidencias-panel.py` y configurar los archivos de entorno correspondientes en cada host.
3. Actualizar API y Panel con sus actualizadores. En el Panel, usar `--habilitar-incidencias` para agregar únicamente el volumen privado de la cola, conservando los montajes anteriores.

No hay tablas ni columnas nuevas. Los errores pendientes permanecen en disco cuando Oracle está caído. El Panel necesita su credencial y el volumen persistente para conservar y entregar sus propios pendientes después de una recreación.

Pruebas locales: integración de permisos y despliegue, Nest/GraphQL real con datos ficticios, captura Oracle, recuperación, idempotencia, control de acceso y recorrido Chromium `test/integracion/incidencias-browser.cjs`. No se consultó ni modificó BDSAL desde estas pruebas.
