# Inicio, acceso y navegación

Inicio de sesión y recuperación, inicio por responsabilidad, catálogo de aplicaciones, espacios de la plataforma, búsqueda, ayuda y vista para presentaciones.

Código: `src/features/{sesion,inicio,aplicaciones,espacio,navegacion,recorrido,ajustes}`. Casos de uso: [CU-01](#cu-01), [CU-02](#cu-02), [CU-03](#cu-03), [CU-15](#cu-15), [CU-22](#cu-22).

<a id="cu-01"></a>

## CU-01 · Entrar y recuperar acceso institucional

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Abrir acceso o recuperación.
2. Validar campos y enviar al BFF.
3. Resolver respuesta institucional.
4. Establecer sesión o mostrar instrucciones de recuperación.
5. Navegar al inicio permitido.

```mermaid
flowchart TD
  inicio["Abrir acceso o recuperación"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Validar campos y enviar al BFF"]
  control -->|Sí| paso1
  paso2["Resolver respuesta institucional"]
  paso1 --> paso2
  paso3["Establecer sesión o mostrar instrucciones de recuperación"]
  paso2 --> paso3
  paso4["Navegar al inicio permitido"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Fallo de perfil se distingue de credenciales inválidas.
- Recuperación no equivale a OTP vecinal de VIVI.
- No mostrar tokens ni respuesta interna completa.

**Objetos y persistencia**

Indirecto: api-autenticacion y ADMAUTEMETRA.TB_USUARIOS, TB_CLAVE_RECUPERACION y TB_CORREO_VALIDACION; el Panel no accede a Oracle.

**Archivos involucrados**

- [src/app/(auth)/forgot-password/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28auth%29/forgot-password/page.tsx)
- [src/app/(auth)/login/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28auth%29/login/page.tsx)
- [src/app/api/auth/recovery/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/auth/recovery/route.ts)
- [src/app/api/graphql/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/graphql/route.ts)
- [src/compartido/autenticacion/constantes.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/auth/constants.ts)
- [src/compartido/autenticacion/normalizarRol.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/auth/normalizeRole.ts)
- [src/compartido/autenticacion/recuperacion.server.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/auth/recovery.server.ts)
- [src/compartido/autenticacion/sesion.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/auth/session.ts)
- [src/features/sesion/pantallas/ClaveOlvidada/ClaveOlvidada.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ForgotPassword/ForgotPassword.module.scss)
- [src/features/sesion/pantallas/ClaveOlvidada/ClaveOlvidada.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ForgotPassword/ForgotPassword.tsx)
- [src/features/sesion/pantallas/ClaveOlvidada/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/ForgotPassword/index.tsx)
- [src/features/sesion/pantallas/InicioSesion/InicioSesion.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Login/Login.module.scss)
- [src/features/sesion/pantallas/InicioSesion/InicioSesion.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Login/Login.tsx)
- [src/features/sesion/pantallas/InicioSesion/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Login/index.tsx)

<a id="cu-02"></a>

## CU-02 · Consultar inicio, perfil y rendimiento personal

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Obtener sesión y bootstrap.
2. Seleccionar vista del actor y cargar indicadores.
3. Mostrar solicitudes, actividad y calendario autorizados.
4. Abrir perfil, estadísticas o detalle relacionado.

```mermaid
flowchart TD
  inicio["Obtener sesión y bootstrap"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Seleccionar vista del actor y cargar indicadores"]
  control -->|Sí| paso1
  paso2["Mostrar solicitudes, actividad y calendario autorizados"]
  paso1 --> paso2
  paso3["Abrir perfil, estadísticas o detalle relacionado"]
  paso2 --> paso3
```

**Excepciones y alternativas**

- Indicador fallido conserva referencia y no inventa valores.
- Un nombre de perfil administrativo no cambia actor.admin.
- Listado vacío y carga fallida son estados distintos.

**Objetos y persistencia**

Indirecto: tickets e historial de ADMEMETRAIT y perfil en ADMAUTEMETRA mediante api-tickets; estadísticas son consultas remotas.

**Archivos involucrados**

- [src/app/(dashboard)/home/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/app/%28dashboard%29/home/page.tsx)
- [src/app/(dashboard)/statistics/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/statistics/page.tsx)
- [src/app/api/admin-dashboard/last-movements/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/last-movements/route.ts)
- [src/app/api/admin-dashboard/last-ticket/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/last-ticket/route.ts)
- [src/app/api/admin-dashboard/stats/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/stats/route.ts)
- [src/app/api/admin-dashboard/team-members/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/team-members/route.ts)
- [src/app/api/admin-dashboard/user-performance/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/admin-dashboard/user-performance/route.ts)
- [src/app/api/annual-report/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/annual-report/route.ts)
- [src/app/api/my-activity/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/my-activity/route.ts)
- [src/app/api/my-stats/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/my-stats/route.ts)
- [src/app/api/technician-events/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/technician-events/route.ts)
- [src/app/api/technician-last-tickets/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/technician-last-tickets/route.ts)
- [src/app/api/technician-stats/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/technician-stats/route.ts)
- [src/app/api/usuario/[userId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/usuario/%5BuserId%5D/route.ts)
- [src/app/api/usuario/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/usuario/route.ts)
- [src/views/Home/Admin/AdminHome.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Admin/AdminHome.module.scss)
- [src/views/Home/Admin/AdminHome.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Admin/AdminHome.tsx)
- [src/views/Home/Admin/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Admin/index.tsx)
- [src/views/Home/Admin/types.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Admin/types.tsx)
- [src/views/Home/Home.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Home.module.scss)
- [src/views/Home/HomeHeading.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/HomeHeading.tsx)
- [src/views/Home/Tech/TechHome.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Tech/TechHome.module.scss)
- [src/views/Home/Tech/TechHome.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Tech/TechHome.tsx)
- [src/views/Home/Tech/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/Tech/index.tsx)
- [src/views/Home/User/UserHome.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/User/UserHome.module.scss)
- [src/views/Home/User/UserHome.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/User/UserHome.tsx)
- [src/views/Home/User/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Home/User/index.tsx)
- [src/views/Platform/HomeWorkspace.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/HomeWorkspace.module.scss)
- [src/views/Platform/HomeWorkspace.tsx](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/views/Platform/HomeWorkspace.tsx)
- [src/features/personas/pantallas/Perfil/Perfil.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Profile/Profile.module.scss)
- [src/features/personas/pantallas/Perfil/Perfil.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Profile/Profile.tsx)
- [src/features/personas/pantallas/Perfil/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Profile/index.tsx)
- [src/views/Statistics/Statistics.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Statistics/Statistics.module.scss)
- [src/views/Statistics/Statistics.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Statistics/Statistics.tsx)
- [src/views/Statistics/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Statistics/index.tsx)

<a id="cu-03"></a>

## CU-03 · Navegar aplicaciones, detectar desuso y bloquear acceso previo

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Cargar catálogo y capacidades.
2. Mostrar aplicaciones y módulos permitidos.
3. Comprobar acceso antes de habilitar formulario.
4. Entrar al módulo o mostrar denegación.
5. Identificar aplicaciones retiradas sin ejecutar sus procesos.

```mermaid
flowchart TD
  inicio["Cargar catálogo y capacidades"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Mostrar aplicaciones y módulos permitidos"]
  control -->|Sí| paso1
  paso2["Comprobar acceso antes de habilitar formulario"]
  paso1 --> paso2
  paso3["Entrar al módulo o mostrar denegación"]
  paso2 --> paso3
  paso4["Identificar aplicaciones retiradas sin ejecutar sus procesos"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Catálogo no disponible no se sustituye por permisos abiertos.
- Funciones corporativas solo se accede desde Personas y accesos.
- MOD13, grabación LPR, los tres reportes semanales y los dos dashboards de Informática no se ofrecen como aplicaciones activas. Las métricas siguen en su sección.
- Consultar caso se ubica en Aplicaciones Juzgado → Consultas; solo se traslada si ya está autorizado en el catálogo. Notificar documento permanece en Jurídico.

**Objetos y persistencia**

Indirecto: catálogo y permisos de api-tickets; no consulta tablas desde el navegador.

**Archivos involucrados**

- [src/app/(dashboard)/aplicaciones/en-desuso/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/aplicaciones/en-desuso/page.tsx)
- [src/app/(dashboard)/aplicaciones/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/aplicaciones/page.tsx)
- [src/app/(dashboard)/home/[appId]/[sectionId]/SectionApps.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/SectionApps.module.scss)
- [src/app/(dashboard)/home/[appId]/[sectionId]/SectionAppsView.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/SectionAppsView.tsx)
- [src/app/(dashboard)/home/[appId]/[sectionId]/[moduleId]/detail/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/%5BmoduleId%5D/detail/page.tsx)
- [src/app/(dashboard)/home/[appId]/[sectionId]/[moduleId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/%5BmoduleId%5D/page.tsx)
- [src/app/(dashboard)/home/[appId]/[sectionId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/%5BsectionId%5D/page.tsx)
- [src/app/(dashboard)/home/[appId]/error.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/error.tsx)
- [src/app/(dashboard)/home/[appId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/home/%5BappId%5D/page.tsx)
- [src/app/api/apps-catalog/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/apps-catalog/route.ts)
- [src/app/unauthorized/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/unauthorized/page.tsx)
- [src/compartido/configuracion/registroApp.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/config/app-registry.ts)
- [src/compartido/configuracion/accesoApps.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/config/apps-access.ts)
- [src/compartido/configuracion/catalogoApps.ts](https://github.com/EMETRA/Sistema-tickets/blob/e3f8676f5121223c9f23aaa036833260efe236f9/src/config/apps-catalog.ts)
- [src/compartido/configuracion/constantes.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/config/constants.ts)
- [src/compartido/configuracion/navegacion.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/config/navigation.ts)
- [src/compartido/configuracion/rutasProtegidas.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/config/protected-routes.ts)
- [src/compartido/configuracion/exigirCatalogoApp.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/config/require-app-catalog.ts)
- [src/compartido/configuracion/accesoRuta.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/config/route-access.ts)
- [src/features/aplicaciones/pantallas/Aplicaciones/Aplicaciones.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Applications/Applications.tsx)
- [src/views/MOD13/MOD13.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD13/MOD13.module.scss)
- [src/views/MOD13/MOD13.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD13/MOD13.tsx)
- [src/views/MOD13/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD13/index.tsx)
- [src/views/MOD13/types.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD13/types.tsx)
- [src/views/PROC01/PROC01.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/PROC01/PROC01.module.scss)
- [src/views/PROC01/PROC01.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/PROC01/PROC01.tsx)
- [src/views/PROC01/types.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/PROC01/types.tsx)
- [src/views/Platform/LegacyModuleBridge.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/LegacyModuleBridge.tsx)

<a id="cu-15"></a>

## CU-15 · Operar los espacios de plataforma, buscar y consultar ayuda

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Resolver sección y capacidades.
2. Cargar workspace o ficha autorizada.
3. Buscar registros dentro del alcance.
4. Mostrar estados de carga, ausencia y error.
5. Navegar a ficha o ayuda sin perder contexto.

```mermaid
flowchart TD
  inicio["Resolver sección y capacidades"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Cargar workspace o ficha autorizada"]
  control -->|Sí| paso1
  paso2["Buscar registros dentro del alcance"]
  paso1 --> paso2
  paso3["Mostrar estados de carga, ausencia y error"]
  paso2 --> paso3
  paso4["Navegar a ficha o ayuda sin perder contexto"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Sección desconocida o no permitida no expone un workspace.
- Registro eliminado no se representa como activo.
- Errores saneados se capturan sin datos sensibles.

**Objetos y persistencia**

Indirecto: registros de ADMEMETRAIT; captura de incidencias mediante api-tickets. No hay consulta Oracle desde el frontend.

**Archivos involucrados**

- [src/app/(dashboard)/ayuda/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/ayuda/page.tsx)
- [src/app/(dashboard)/espacio/[section]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/espacio/%5Bsection%5D/page.tsx)
- [src/compartido/observabilidad/incidentesServidor.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/observability/server-incidents.ts)
- [src/features/espacio/pantallas/RutaPlataforma.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/PlatformRoute.tsx)
- [src/features/registros/pantallas/EspacioBusqueda.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/SearchWorkspace.tsx)

<a id="cu-22"></a>

## CU-22 · Cambiar la vista para presentaciones y pruebas visuales

**Actor:** Cuenta con administración efectiva de Tickets, confirmada por el bootstrap.

**Precondiciones:** Sesión válida y `actor.admin=true`; no basta un perfil llamado USER_ADMIN.

**Flujo y resultado**

1. Abrir Menú de usuario → Cambiar vista.
2. Elegir Usuario, Técnico, Desarrollador, DevOps, Asignación o Jefatura y aplicar.
3. Consultar la portada y navegación de esa vista. Si estaba en un formulario, se conserva la pantalla y el aviso ofrece Ver inicio de esta vista.
4. Navegar entre pantallas; la selección continúa mientras permanezca esa sesión y el layout.
5. Pulsar Volver a mi vista o seleccionar Mi vista actual para restaurar la presentación habitual.

```mermaid
flowchart TD
  inicio["Abrir menú de usuario"] --> admin{"Administración efectiva"}
  admin -->|No| sinSelector["Conservar vista habitual sin selector"]
  admin -->|Sí| elegir["Elegir y aplicar vista"]
  elegir --> mostrar["Proyectar portada y navegación; mostrar aviso"]
  mostrar --> navegar["Consultar datos autorizados de la misma cuenta"]
  navegar --> volver["Volver a la vista habitual"]
```

**Excepciones y alternativas**

- Cancelar o Escape conserva la selección anterior y devuelve el foco al menú.
- Recargar, cerrar sesión, cambiar de cuenta/sesión o perder administración desactiva la presentación temporal.
- El aviso aclara que datos y permisos pertenecen a la cuenta real. Las pruebas de autorización de otra persona necesitan una sesión de esa persona.
- Una selección desconocida no proyecta privilegios ni habilita el selector.

**Objetos y archivos involucrados**

No escribe en Oracle ni cambia perfiles, roles, cookies o token. Reutiliza el bootstrap y consultas existentes de métricas, tickets y calendario, autorizadas por api-tickets. El runtime original de permisos se conserva.

- [Proyección y navegación](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/platform/presentation.ts).
- [Contexto temporal por cuenta y sesión](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/platform/presentation-context.tsx).
- [Selector accesible](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/components/client/organisms/WorkspaceViewSwitcher/WorkspaceViewSwitcher.tsx).
- [Shell y aviso de presentación](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/components/client/templates/SystemLayout/SystemLayout.tsx).
- [Portada según vista](https://github.com/EMETRA/Sistema-tickets/blob/9d497b6ff471410ea5a96ba6df5e707ccebd8e43/src/views/Platform/HomeWorkspace.tsx).

## Catálogo vigente

- Recaudación: mod13 y proc01 se retiran del catálogo. Sus enlaces antiguos llevan a /aplicaciones/en-desuso.
- Informática: mod06 se consulta únicamente desde /espacio/accesos?tab=corporate; conserva el permiso y el gate del API. Su enlace antiguo redirige antes del gate de catálogo.

## Catálogo de aplicaciones y fuentes reales

El catálogo de aplicaciones se valida en el API para cada sesión. Una navegación de página/RSC usa la cookie de sesión; las llamadas del navegador al BFF pueden usar Authorization. Una cabecera inválida no se sustituye por una cookie de otra identidad. Las respuestas se mantienen privadas y sin caché compartida.

El fallo al abrir `/home/comunicacion` se producía porque la lectura del catálogo en servidor exigía exclusivamente Authorization. La navegación ahora transmite la sesión existente. Los errores de consulta se muestran con reintento; un fallo de red no se convierte en una denegación de acceso ni en un catálogo vacío. Las aplicaciones ausentes del catálogo siguen denegadas. La respuesta de error del BFF no devuelve errores internos del proveedor ni credenciales.

**Infraestructura** consulta las observaciones recibidas de cada servidor y refresca la vista cada minuto mientras esté abierta y visible. El Panel no ejecuta comandos de Docker ni SSH. **Sistemas → Estado de repositorios** consulta rama, commit, comprobaciones y PR abiertos hacia la rama del vínculo seleccionado. Un commit de GitHub no certifica la versión desplegada en un servidor.

Para habilitar las fuentes reales, registrar en api-tickets los servidores, aplicaciones y repositorios y seguir [la guía de instalación de las fuentes](https://github.com/EMETRA/api-tickets/blob/QA/docs/plataforma/FUENTES_REALES.md). Requiere:

- Observador local configurado/programado por separado en consultan y eme02, UUID del servidor, clave exclusiva y base HTTPS del API accesible desde ambas máquinas.
- Credencial GitHub de solo lectura configurada únicamente en api-tickets para los repositorios necesarios. El Panel recibe metadatos autorizados, nunca esa credencial.
- Mantener el endpoint y montajes existentes del despliegue del Panel y actualizar con su script de preservación.

No requiere tablas nuevas ni cambios en api-autenticacion. Sin fuentes conectadas se muestra ausencia de datos/conexión; no se simula un estado real.

```bash
pnpm typecheck
pnpm test:integracion
pnpm exec next build --webpack
node test/integracion/aplicaciones-fuentes-browser.cjs
```

El recorrido usa Next compilado y fuentes locales ficticias. Incluye navegación desde Aplicaciones hacia Comunicación/Noticias y entrada directa con cookies, denegación de rutas ajenas, lectura de repositorios con comprobación fallida, ausencia de credencial, adaptación a móvil y reintento después de un fallo deliberado. No consulta GitHub real, Oracle ni los servidores institucionales.
