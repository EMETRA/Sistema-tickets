# Recursos humanos

Ficha de RRHH, actualizaciones obligatorias, reportes, visa de nóminas y boletas de pago.

Código: `src/features/rrhh`. Casos de uso: [CU-17](#cu-17), [CU-18](#cu-18), [CU-RH-01](#cu-rh-01).

<a id="cu-17"></a>

## CU-17 · Consultar RRHH y exportar visa de nóminas

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Comprobar permiso del módulo antes de seleccionar.
2. Cargar filtros y campos.
3. Consultar datos o exportación.
4. Informar resultado vacío o descargar Excel con datos.

```mermaid
flowchart TD
  inicio["Comprobar permiso del módulo antes de seleccionar"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Cargar filtros y campos"]
  control -->|Sí| paso1
  paso2["Consultar datos o exportación"]
  paso1 --> paso2
  paso3["Informar resultado vacío o descargar Excel con datos"]
  paso2 --> paso3
```

**Excepciones y alternativas**

- Permiso denegado se muestra antes de completar el proceso.
- Archivo de solo encabezados no se confunde con consulta exitosa con filas.
- Los datos de empleados no se migran.

**Objetos y persistencia**

Indirecto: ADMINSIAF y fuentes de ReporteRh/VisaNomina de api-tickets.

**Archivos involucrados**

- [src/app/api/MOD04/visaNominaExportExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD04/visaNominaExportExcel/route.ts)
- [src/app/api/MOD05/reporteRhCamposDisponibles/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhCamposDisponibles/route.ts)
- [src/app/api/MOD05/reporteRhEstatusOpciones/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhEstatusOpciones/route.ts)
- [src/app/api/MOD05/reporteRhExportExcel/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhExportExcel/route.ts)
- [src/app/api/MOD05/reporteRhResultados/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/MOD05/reporteRhResultados/route.ts)
- [src/features/rrhh/pantallas/MOD04/MOD04.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD04/MOD04.module.scss)
- [src/features/rrhh/pantallas/MOD04/MOD04.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD04/MOD04.tsx)
- [src/features/rrhh/pantallas/MOD04/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD04/index.tsx)
- [src/features/rrhh/pantallas/MOD05/MOD05.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD05/MOD05.module.scss)
- [src/features/rrhh/pantallas/MOD05/MOD05.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD05/MOD05.tsx)
- [src/features/rrhh/pantallas/MOD05/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD05/index.tsx)

<a id="cu-18"></a>

## CU-18 · Preparar PDF y enviar boletas de pago autorizadas

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Elegir tipo y maestro de nómina.
2. Consultar previa y abrir el PDF.
3. Autorizar lote y revisar destinatario de prueba.
4. Enviar boletas autorizadas.
5. Actualizar resultados y conciliar si son inciertos.

```mermaid
flowchart TD
  inicio["Elegir tipo y maestro de nómina"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Consultar previa y abrir el PDF"]
  control -->|Sí| paso1
  paso2["Autorizar lote y revisar destinatario de prueba"]
  paso1 --> paso2
  paso3["Enviar boletas autorizadas"]
  paso2 --> paso3
  paso4["Actualizar resultados y conciliar si son inciertos"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- PENDIENTE no significa enviado.
- Aceptado por SMTP no acredita entrega al buzón.
- Error en send-next conserva lote y referencia.
- Un reenvío requiere revisar resultado anterior.

**Objetos y persistencia**

Indirecto: nómina ADMINSIAF; ADMEMETRANOTIFICACIONES.TB_TK_BOLETA_LOTES y TB_TK_BOLETA_ENVIOS vía api-tickets.

**Archivos involucrados**

- [src/features/rrhh/pantallas/EspacioNomina.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/PayrollWorkspace.module.scss)
- [src/features/rrhh/pantallas/EspacioNomina.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/PayrollWorkspace.tsx)

<a id="cu-rh-01"></a>

## CU-RH-01 · Ver mi ficha de RRHH y gestionar actualizaciones obligatorias

**Actores:** Usuario autenticado para su propio perfil; personal de RRHH con permisos específicos para convocar y revisar; administración efectiva de Tickets.

**Entradas:** `/mi-perfil`, `/notificaciones`, `/mi-perfil?campana=...` y `/home/rrhh/formularios/rh-datos`. Campañas requieren preparación y bandera en el API. El perfil no usa el nombre del usuario para resolver al empleado.

**Recorrido personal**

1. Abrir Mi perfil desde el menú de usuario. Presentar la ficha oficial agrupada, su código vinculado y las campañas; explicar un vínculo pendiente sin mostrar otra ficha.
2. Consultar el recordatorio obligatorio en la campana, el aviso y Notificaciones; acceder desde ahí a la campaña.
3. Revisar campos, modo de aplicación y cierre. Antes de apertura/después del cierre, mostrar estado sin habilitar envío.
4. Editar únicamente los campos permitidos o confirmar los solicitados. Para corregir un dato de solo confirmación, exigir observación y enviarla a RRHH sin modificar ese dato.
5. Enviar con idempotencia; mantener lo escrito ante errores y mostrar referencia. Informar si se aplicaron los editables o quedaron pendientes de aprobación.
6. Actualizar perfil/avisos y consultar observaciones del revisor. Una devolución durante el plazo vuelve a habilitar el formulario y el recordatorio.

**Recorrido de RRHH**

1. Validar acceso antes de mostrar configuración y datos. Elegir nombre, instrucciones, campos, modo y periodo en hora de Guatemala.
2. Publicar para el grupo de cuentas habilitadas de empresa 97; conservar el grupo, campos y modo publicados.
3. Abrir avance y consultar porcentaje de enviados, pendientes, aplicados/confirmados, contacto y revisados. Paginar o filtrar sin cambiar el total convocado.
4. Abrir cada envío, comparar anterior/propuesta y consultar observaciones, contacto y versiones anteriores.
5. Aprobar/aplicar, devolver solo durante plazo y sin aplicar, o solicitar atención sin aplicar incluso después del cierre. Registrar nota visible.
6. Contactar al empleado para los datos observados y finalizar la atención, conservando la trazabilidad. Cerrar anticipadamente si corresponde.

```mermaid
flowchart TD
  usuario["Usuario abre Mi perfil o Notificaciones"] --> vinculo{"Vínculo y campaña disponibles"}
  vinculo -->|No| estado["Explicar vínculo pendiente, programación o cierre"]
  vinculo -->|Sí| campos["Editar o confirmar campos solicitados"]
  campos --> corregir{"Solicita corrección"}
  corregir -->|Sí| nota["Observación obligatoria para RRHH"]
  corregir -->|No| enviar["Enviar actualización propia"]
  nota --> enviar
  enviar --> resultado{"Aplicar al enviar"}
  resultado -->|Sí| aplicado["Mostrar resultado de aplicación"]
  resultado -->|No| pendiente["Mostrar pendiente de aprobación"]
  aplicado --> reporte["RRHH consulta avance y cada envío"]
  pendiente --> reporte
  reporte --> revision["Aprobar, devolver o atender por contacto"]
  revision --> final["Registrar decisión y actualizar estado e indicadores"]
```

**Excepciones:** 401/403 → bloquear acceso; 400 → indicar campo inválido sin perder el formulario; 409 → consultar estado/recargar datos oficiales y revisar confirmaciones; fallo técnico → referencia y reintento. No aceptar un PDF/archivo como dato editable ni escribir sueldos o claves laborales. Una cuenta sin vínculo no puede actualizar un empleado supuesto. Una campaña cerrada no habilita proceso de envío. Un envío automático no se presenta como revisión humana. Los fallos temporales de bandeja conservan el aviso conocido y usan espera creciente; 401/403 detienen repetición automática.

**Objetos DB indirectos:** ADMINSIAF.TB_EMPLEADOS; ADMAUTEMETRA.TB_USUARIOS; ADMEMETRAIT.TB_TK_RH_CAMPANAS, TB_TK_RH_DESTINOS y TB_TK_RH_ENTREGAS; catálogo, permisos, confirmaciones, comandos y auditoría de la plataforma. Solo el API consulta/aplica datos corporativos.

**Archivos:** [src/features/rrhh/pantallas/EspacioPerfilRrhh.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/views/Platform/HrProfileWorkspace.tsx), [src/features/rrhh/pantallas/EspacioCampanasRrhh.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/views/Platform/HrCampaignsWorkspace.tsx), [src/features/rrhh/pantallas/HistorialEntregaRrhh.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/views/Platform/HrDeliveryHistory.tsx), [src/features/rrhh/servicios/rrhh-notifications.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/platform/hr-notifications.tsx), [src/features/rrhh/servicios/rrhh.ts](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/platform/hr.ts), [src/app/api/platform/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/app/api/platform/[...path]/route.ts). Preparación QA: [sql/rrhh/README.md](https://github.com/EMETRA/api-tickets/blob/68f2223df8324c0ec39dac4e0e521c4ff29a240e/sql/rrhh/README.md); arquitectura y contratos: [manual técnico](#rrhh-personal).

**Datos complementarios de este mismo caso**

- RRHH selecciona por separado familiares, formación académica y alergias a medicamentos, con edición o solo confirmación.
- El usuario agrega varias filas o declara que no tiene registros; no responder queda distinto de una declaración negativa. Carrera/nivel y su estado se registran por separado, incluyendo cierre de pénsum.
- El servidor valida los registros y conserva anterior/propuesta. AL_ENVIAR o APROBAR aplica solo las secciones solicitadas a `ADMEMETRAIDENTIDAD.TB_RH_FICHAS_EXT`, `TB_RH_FAMILIARES`, `TB_RH_ESTUDIOS` y `TB_RH_ALERGIAS`; un campo de confirmación conserva su observación sin modificar filas.
- Las sustituciones retiran lógicamente filas con autor/fecha; las versiones de entrega conservan historial. Un fallo revierte la aplicación en la transacción y no marca el envío como aplicado.
- Sin la bandera de ampliación no se consultan esas tablas. La preparación adicional es `sql/rrhh/05–07`; el registro oficial del empleado permanece en ADMINSIAF y su cuenta en ADMAUTEMETRA.

<a id="rrhh-personal"></a>

## Perfil personal, notificaciones y campañas de RRHH

`/mi-perfil` es el destino del menú personal para todos los roles autenticados. Los enlaces antiguos al propio colaborador reutilizan la misma vista; los perfiles de terceros conservan la información básica permitida, sin la ficha privada de RRHH. [src/features/rrhh/pantallas/EspacioPerfilRrhh.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/views/Platform/HrProfileWorkspace.tsx) presenta campos oficiales agrupados y buscables, el estado de vínculo, bienes asignados y convocatorias. El navegador no elige otro empleado: `GET /api/platform/hr/me` se resuelve por el actor en el API. Números, texto y fechas se presentan como datos; archivos/fotografía se representan como registro de archivo, sin mostrar rutas de descarga públicas.

`/notificaciones` y la campana superior integran los avisos de campañas y un enlace al seguimiento de tickets. [src/features/rrhh/servicios/rrhh-notifications.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/platform/hr-notifications.tsx) muestra el aviso obligatorio mientras una campaña esté abierta y PENDIENTE/DEVUELTA. Consulta al entrar, volver al foco, finalizar un trámite y periódicamente con la pestaña visible. Ante fallo temporal conserva el último aviso conocido y reintenta con espera creciente de 30 segundos a 5 minutos; no repite automáticamente 401/403. Una campaña programada se anuncia con su apertura y una cerrada se identifica como tal. La convocatoria persiste en Oracle aunque el usuario esté desconectado; no se necesita permiso de notificaciones del navegador ni un worker adicional.

En `/mi-perfil?campana=...`, el formulario comprueba estado y vínculo antes de habilitar campos. Solo muestra los solicitados por RRHH; CONFIRMAR exige correcto o corrección con observación. El campo confirmado no se vuelve editable por manipular React: el API valida el contrato publicado. Enviar usa `fn_ejecutarComandoPlataforma` sin la doble confirmación administrativa, aunque el usuario tenga administración, porque el actor/destinatario son propios. Conserva la entrada ante fallos y puede recargar los datos oficiales para revisar cambios concurrentes; los campos de confirmación se deben responder otra vez. AL_ENVIAR modifica los campos editables al enviar; CON_REVISION conserva la propuesta hasta aprobación. Una devolución recupera la propuesta anterior y las observaciones; un borrador local, incluso vacío, tiene prioridad. Las confirmaciones siempre se solicitan de nuevo. No guardar fichas ni respuestas personales en localStorage.

El módulo `rh-datos` se abre desde **Aplicaciones de Recursos Humanos → Formularios → Actualización de datos del personal**. ModuleAccessGate bloquea el formulario antes de pedir opciones/datos. [src/features/rrhh/pantallas/EspacioCampanasRrhh.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/views/Platform/HrCampaignsWorkspace.tsx) usa las acciones LEER/INSERTAR/EDITAR para consultar, gestionar y revisar, además de la validación del API en cada petición. La vista permite programar o activar, definir cierre exacto/plazos habituales, seleccionar hasta 50 campos con edición/confirmación y elegir modo de aplicación. La lista de campos tiene búsqueda y scroll propio para evitar crecer indefinidamente. La apertura calculada al publicar permanece estable durante un reintento de la misma solicitud; perder la respuesta no debe producir una segunda convocatoria.

[src/features/rrhh/servicios/rrhh.ts](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/platform/hr.ts) centraliza contratos y fechas: controles en hora de Guatemala, instantes ISO con zona, presets de días y un mes calendario con ajuste al último día válido, incluso cuando la fecha UTC ya cambió de mes. No deducir el plazo desde la zona del navegador ni sustituir el mes por 30 días.

El reporte distingue porcentaje enviado, datos aplicados/confirmados, contacto y revisión humana. Su 100% es el grupo convocado al publicar y no cambia al filtrar filas. Cada entrega muestra anterior/propuesta, observaciones y contacto. [src/features/rrhh/pantallas/HistorialEntregaRrhh.tsx](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/views/Platform/HrDeliveryHistory.tsx) carga/pagina versiones anteriores de forma separada, sin volver a aplicarlas. Las decisiones permiten aprobar, devolver dentro de plazo, solicitar contacto sin aplicar y finalizar atención. La observación del revisor es obligatoria y visible al usuario. Las acciones administrativas conservan la revisión/confirmación de Tickets.

El BFF de plataforma solo incorpora el prefijo `hr`: Bearer, cabeceras privadas, conservación de HTTP/referencia y `cache: no-store`. No hay SQL, secretos ni lógica de aplicación oficial en Next. El API requiere `TICKETS_HR_SELF_SERVICE_ENABLED=true` para campañas, con valor predeterminado false; el perfil propio sigue siendo lectura. No se añade una variable pública de cliente. Instalar/verificar según [sql/rrhh/README.md](https://github.com/EMETRA/api-tickets/blob/68f2223df8324c0ec39dac4e0e521c4ff29a240e/sql/rrhh/README.md), actualizar API y luego Panel y asignar los permisos funcionales de RRHH. Las tablas corporativas permanecen en ADMINSIAF y la identidad en ADMAUTEMETRA; las tres tablas del trámite pertenecen a ADMEMETRAIT.

Validación: [test/integracion/rrhh-datos.test.cjs](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/test/integracion/rrhh-datos.test.cjs) comprueba fechas de Guatemala/mes, rutas de todos los roles y el BFF privado. [test/integracion/rrhh-datos-browser.cjs](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/test/integracion/rrhh-datos-browser.cjs) usa backend/sesión ficticios y recorre perfil, aviso, confirmación con observación, reintento idempotente, programación, ambos modos declarados, aprobación, contacto, cierre, permisos previos, recuperación de bandeja y anchos 1440/1024/390. La escritura real se valida en las pruebas del API; la instalación y datos reales quedan pendientes de QA. Ver [CU-RH-01](#cu-rh-01).

### Formularios de datos complementarios

[HrCollections](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/views/Platform/HrCollections.tsx) añade registros repetibles de padres/hijos/cónyuge, formación académica y alergias a medicamentos. La configuración de controles y presentación está en [hr-extended.ts](https://github.com/EMETRA/Sistema-tickets/blob/d4bd5264975a6663e3399bdc155f65141b38d7d9/src/platform/hr-extended.ts). Cada sección comienza sin declaración y obliga a elegir registro o ausencia explícita. Retirar el último registro deja la declaración pendiente, sin asumir una respuesta negativa. El perfil, los valores originales y las propuestas usan listas con etiquetas; nunca se presenta el JSON técnico.

RRHH puede solicitar las tres secciones de forma independiente; al seleccionarlas se propone EDITAR para su primer registro, pudiendo cambiar a CONFIRMAR. El estado de cierre de pénsum es independiente del nivel académico. Los controles permiten varios registros con límites, búsqueda del campo en la campaña y diseño adaptable. Las validaciones definitivas pertenecen al API. La aplicación conserva AL_ENVIAR/CON_REVISION y sus observaciones, historial e idempotencia.

El navegador no configura el esquema ni las credenciales. El API incorpora los campos solo al activar `TICKETS_HR_EXTENDED_ENABLED`, después de preparar las cuatro tablas de ADMEMETRAIDENTIDAD. El usuario sigue vinculado al empleado de ADMINSIAF. La prueba de navegador usa dos familiares ficticios, una licenciatura con cierre de pénsum y ausencia declarada de alergias, y comprueba los envíos y la revisión en escritorio/móvil.

## Envío de boletas de pago

- RRHH / Procesos / Envío de boletas de pago: revisa la nómina, las exclusiones y el PDF privado, autoriza un lote y ejecuta sus envíos secuencialmente. PRUEBA requiere un empleado y destino exclusivo al correo indicado. Hay historial, pausa/reanudación y conciliación administrativa de resultados inciertos.
