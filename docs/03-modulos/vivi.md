# VIVI

Usuarios y actividad de VIVI consultados desde Informática.

Código: `src/features/vivi`. Casos de uso: [CU-23](#cu-23).

<a id="cu-23"></a>

## CU-23 · Consultar usuarios y actividad de VIVI desde Informática

**Actor:** Administración efectiva de Tickets o cuenta con TICKETS_VIVI_REPORTES_LEER. El nombre USER_ADMIN por sí solo no concede acceso.

**Precondiciones y entrada:** Plataforma activa, módulo `vivi-reportes` registrado y activo, sesión Bearer y SELECT de la cuenta técnica sobre las fuentes. El complemento SQL solo prepara catálogo y permiso funcional. La ruta es `/home/informatica/reportes/vivi-reportes`.

**Flujo y resultado**

1. Entrar a Aplicaciones de Informática → Reportes → Reportes de VIVI; comprobar permiso antes de mostrar el formulario.
2. Consultar usuarios por nombre, correo, teléfono o ID, cuenta activa/inactiva, con/sin actividad y fecha de inscripción.
3. Mostrar total del filtro completo, distribución de cuentas, usuarios con/sin publicaciones y página de hasta 50 usuarios. Los contadores por usuario incluyen su historial completo.
4. Abrir la ficha: nombres, apellidos, correo, teléfono, fecha/estado de registro, DPI, NIT, nacimiento, códigos de sexo/etnia/residencia, zona, dirección y placa declarada. Distinguir nulos de cero y datos declarados de identidad o propiedad acreditada.
5. Consultar su actividad, o abrir Avisos y reportes para una consulta global. Filtrar por ID VIVI, origen, estado y fecha en que se guardó el registro; agrupar los totales por origen/estado.
6. Mostrar avisos con caso, placa y motivo, y reportes de incidentes con estado de publicación. No confundir IDs iguales de orígenes distintos; vincular siempre NOUSUARIO con ID_USUARIO_VIVI.
7. Cambiar de página conservando los filtros aplicados o descargar el CSV de la página confirmada. No modificar cuentas, casos ni publicaciones.

```mermaid
flowchart TD
  entrada["Abrir Reportes de VIVI"] --> permiso{"Sesión, módulo y permiso vigentes"}
  permiso -->|No| denegar["No mostrar formulario ni consultar fuentes"]
  permiso -->|Sí| usuarios["Filtrar y contar usuarios inscritos"]
  usuarios --> ficha["Consultar ficha de registro declarada"]
  ficha --> actividad["Consultar avisos y reportes del usuario"]
  permiso -->|Sí| actividad
  actividad --> resultado["Agrupar por origen y estado y paginar"]
  usuarios --> pagina["Exportar solo la página confirmada"]
  resultado --> pagina
```

**Excepciones y alternativas**

- Un módulo inactivo o un permiso ausente se deniega incluso mediante acceso directo. No se infiere acceso por nombre de perfil.
- Fechas inválidas o invertidas, filtros desconocidos/repetidos, ID no positivo, estado incompatible con el origen o página inválida se rechazan antes de leer las fuentes VIVI.
- Las fechas incluyen los días completos de Guatemala. Sin fechas, el historial no se limita a los últimos 30 días.
- Un usuario inexistente devuelve 404; una consulta sin coincidencias devuelve totales cero y lista vacía.
- No publicado no se presenta como publicado ni como un fallo de correo; una cuenta activa no acredita identidad del titular.
- Una caída o un ORA conserva el diagnóstico saneado por referencia e incidencia. La pantalla conserva resultados confirmados y permite reintentar; no fabrica un total cero ante un fallo.
- No se consultan HASH_CLAVE, CREDENCIAL_VERSION, PUSH_TOKEN, OTP, sesiones, documentos ni evidencias.
- El CSV contiene solo las filas de la página actual; no se anuncia como una exportación de todo el universo filtrado.

**Objetos y persistencia**

| Objeto | Uso |
| --- | --- |
| ADMEMETRAIDENTIDAD.TB_VIVI_USUARIOS | Registro y ficha declarada; clave NOUSUARIO. |
| ADMEMETRAVEHICULAR.TB_VIVI_DENUNCIAS | Avisos, caso, placa, estado y fecha de registro. |
| ADMEMETRAVEHICULAR.TB_VIVI_REPORTES | Incidentes, usuario VIVI, fecha y publicación. |
| ADMEMETRAVEHICULAR.TB_VIVI_REGLAMENTO | Descripción del motivo del aviso. |
| ADMEMETRANOTIFICACIONES.TB_VIVI_TIPOS_INCIDENTE | Nombre del incidente. |
| ADMEMETRAIDENTIDAD.TB_TK_MODULOS | Entrada activa y permiso estable del formulario. |
| ADMAUTEMETRA.TB_PERMISOS | Permiso funcional TICKETS_VIVI_REPORTES_LEER. |

Persistencia remota mediante api-tickets. El Panel no conecta a Oracle ni replica estos perfiles en almacenamiento local. Los datos de la ficha y los resultados permanecen en el estado de la pantalla.

**Archivos involucrados**

- [src/features/vivi/pantallas/EspacioReportesVivi.tsx](https://github.com/EMETRA/Sistema-tickets/blob/b29ea52c21307f21bb49041ba2e8f76fb8080f44/src/views/Platform/ViviReportsWorkspace.tsx)
- [src/features/vivi/pantallas/EspacioReportesVivi.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/b29ea52c21307f21bb49041ba2e8f76fb8080f44/src/views/Platform/ViviReportsWorkspace.module.scss)
- [src/features/vivi/servicios/reportesVivi.ts](https://github.com/EMETRA/Sistema-tickets/blob/b29ea52c21307f21bb49041ba2e8f76fb8080f44/src/platform/vivi-reports.ts)
- [src/compartido/configuracion/registroApp.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/config/app-registry.ts)
- [src/app/api/platform/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/b29ea52c21307f21bb49041ba2e8f76fb8080f44/src/app/api/platform/%5B...path%5D/route.ts)
