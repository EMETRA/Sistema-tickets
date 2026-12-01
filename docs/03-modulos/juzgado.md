# Juzgado

Casos judiciales VIVI y reimpresión de boletas de tránsito N.

Código: `src/features/juzgado`. Casos de uso: [CU-21](#cu-21), [CU-24](#cu-24).

<a id="cu-21"></a>

## CU-21 · Buscar y tramitar casos judiciales VIVI

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Entrada del catálogo:** Aplicaciones Juzgado → Consultas → Consultar caso, `/home/juzgado/consultas/juz01`. Los marcadores anteriores de Jurídico redirigen conservando el caso; los permisos judiciales se mantienen.

**Flujo y resultado**

1. Escribir al menos tres caracteres (incluidos seis o el código completo).
2. Mostrar resultados con placa y datos de identificación permitidos.
3. Abrir caso dentro de la sede autorizada.
4. Consultar evidencia y registrar gestión o resolución.
5. Mostrar documento y resultado persistido.

```mermaid
flowchart TD
  inicio["Escribir al menos tres caracteres (incluidos seis o el código completo)"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Mostrar resultados con placa y datos de identificación permitidos"]
  control -->|Sí| paso1
  paso2["Abrir caso dentro de la sede autorizada"]
  paso1 --> paso2
  paso3["Consultar evidencia y registrar gestión o resolución"]
  paso2 --> paso3
  paso4["Mostrar documento y resultado persistido"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Búsqueda menor de tres caracteres no llama al API; con tres, seis o el código completo se consulta por el inicio.
- Tabla y tarjetas móviles conservan identificación equivalente.
- Si hay más de 20 coincidencias, `BUSQUEDA_DEMASIADO_AMPLIA` pide precisar con seis caracteres o el código completo.
- Acción no permitida por estado se bloquea.
- Reintentos no duplican resolución.
- Una decisión confirmada puede tener PDF pendiente. El fallo de generación conserva la referencia HTTP del API y el aviso indica reintentar únicamente el documento. Cada clic documental obtiene un comando y confirmaciones nuevos, conservando el mismo ID de resolución; no modifica la identidad de la decisión.
- El proxy solo acepta JSON para generar metadata y tipos de archivo permitidos para descargar. Registra los fallos técnicos que no tengan una referencia del API y no devuelve mensajes internos.

**Objetos y persistencia**

Indirecto: dominio judicial ADMEMETRAVEHICULAR mediante api-tickets; archivos privados por rutas autorizadas.

**Archivos involucrados**

- [src/features/juzgado/servicios/graphql/juzgado.ts](https://github.com/EMETRA/Sistema-tickets/blob/b77da403cba653095c8156b0e2c13035a96b606b/src/api/graphql/juzgado.ts)
- [src/features/juzgado/servicios/graphql/juzgadoVista.ts](https://github.com/EMETRA/Sistema-tickets/blob/cd953b4ea8731336669948645a55032e5f5eabba/src/api/graphql/juzgado-vista.ts)
- [src/app/api/JUZ01/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/b77da403cba653095c8156b0e2c13035a96b606b/src/app/api/JUZ01/%5B...path%5D/route.ts)
- [src/features/juzgado/pantallas/JUZ01/JUZ01.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/cd953b4ea8731336669948645a55032e5f5eabba/src/views/JUZ01/JUZ01.module.scss)
- [src/features/juzgado/pantallas/JUZ01/JUZ01.esquema.ts](https://github.com/EMETRA/Sistema-tickets/blob/cd953b4ea8731336669948645a55032e5f5eabba/src/views/JUZ01/JUZ01.schema.ts)
- [src/features/juzgado/pantallas/JUZ01/JUZ01.tsx](https://github.com/EMETRA/Sistema-tickets/blob/cd953b4ea8731336669948645a55032e5f5eabba/src/views/JUZ01/JUZ01.tsx)
- [src/features/juzgado/pantallas/JUZ01/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/JUZ01/index.tsx)
- [src/features/juzgado/pantallas/DetalleJUZ01/AnalisisEvidencias.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/JUZ01Detail/AnalisisEvidencias.tsx)
- [src/features/juzgado/pantallas/DetalleJUZ01/EvidenciasCaso.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/JUZ01Detail/EvidenciasCaso.tsx)
- [src/features/juzgado/pantallas/DetalleJUZ01/DetalleJUZ01.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/cd953b4ea8731336669948645a55032e5f5eabba/src/views/JUZ01Detail/JUZ01Detail.module.scss)
- [src/features/juzgado/pantallas/DetalleJUZ01/DetalleJUZ01.tsx](https://github.com/EMETRA/Sistema-tickets/blob/b77da403cba653095c8156b0e2c13035a96b606b/src/views/JUZ01Detail/JUZ01Detail.tsx)
- [src/features/juzgado/pantallas/DetalleJUZ01/tipos.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/JUZ01Detail/types.tsx)

<a id="cu-24"></a>

## CU-24 · Reimprimir una boleta de tránsito N desde Juzgado

**Actor y precondición:** Cuenta con sesión válida, módulo `juz02` activo y administración efectiva o `TICKETS_JUZGADO_BOLETAS_N_LEER`. Se comprueba el acceso antes de presentar el formulario, además de la comprobación del API.

1. Abrir Aplicaciones Juzgado → Reportes → Reimpresión de boletas de tránsito N.
2. Escribir el número o pegar `N-1234567`; enviar la consulta manualmente.
3. Validar y mostrar el detalle privado: placa destacada, fecha, vehículo, infractor, agente, artículos e importe.
4. Contrastar los datos y pulsar Ver PDF para reimpresión.
5. Recuperar el PDF autenticado, validar sus bytes y abrir la vista previa.
6. Abrir el PDF para imprimir desde el navegador o descargarlo. Al cambiar el número, cerrar o abandonar la vista, retirar el documento previo y revocar su URL.

```mermaid
flowchart TD
  inicio["Abrir reporte en Juzgado"] --> permiso{"Acceso permitido"}
  permiso -->|No| bloqueo["Bloquear formulario antes de completarlo"]
  permiso -->|Sí| numero["Escribir número N y consultar"]
  numero --> respuesta{"Detalle válido"}
  respuesta -->|No| error["Conservar entrada y ofrecer reintento"]
  respuesta -->|Sí| contraste["Contrastar placa y artículos"]
  contraste --> pdf["Recuperar PDF privado"]
  pdf --> documento{"PDF válido"}
  documento -->|No| reintento["Mostrar referencia y reintentar PDF"]
  documento -->|Sí| salida["Vista previa, descarga o impresión"]
```

**Excepciones:** Otra serie o número inválido → no enviar consulta. Sin sesión/permiso → bloquear acceso. Boleta inexistente → explicar el 404 y conservar el número. Fallo Oracle/transporte → mostrar referencia del API y permitir reintento, sin repetir acciones de emisión. PDF de otro formato o detalle incompatible → no presentarlo como documento válido. Cambiar el número → retirar resultados y archivo anteriores. Las acciones no generan multas, pagos ni firmas y no acreditan impresión física.

**Objetos DB indirectos:** Fuentes de remisiones, vehículos, conductores y reglamento en BASEDATOS; saldo y empleados en ADMINSIAF; empalme de agentes y función de días hábiles en ADMEMETRA; SEMANA_HABIL; catálogo y permisos de Tickets. Solo api-tickets abre estas fuentes. Detalle del contrato y reglas: [manual técnico](#reimpresion-n).

**Archivos:** [src/features/juzgado/pantallas/EspacioReimpresionesTransito.tsx](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/src/views/Platform/TransitReprintsWorkspace.tsx), [src/features/juzgado/pantallas/EspacioReimpresionesTransito.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/src/views/Platform/TransitReprintsWorkspace.module.scss), [src/features/juzgado/servicios/reimpresionesTransito.ts](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/src/platform/transit-reprints.ts), [src/compartido/configuracion/registroApp.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/config/app-registry.ts), [src/compartido/plataforma/cliente.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/platform/client.ts), [src/app/api/platform/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/app/api/platform/[...path]/route.ts). Pruebas: [test/integracion/reimpresion-n.test.cjs](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/test/integracion/reimpresion-n.test.cjs) y [test/integracion/reimpresion-n-browser.cjs](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/test/integracion/reimpresion-n-browser.cjs). La habilitación del catálogo y los permisos corresponde a api-tickets; no depende de modificar el catálogo dummy en el servidor.

<a id="reimpresion-n"></a>

## Reimpresión de boletas de tránsito N

Ruta: `/home/juzgado/reportes/juz02`, en **Aplicaciones Juzgado → Reportes**. El módulo se monta desde APP_REGISTRY y mantiene ModuleAccessGate antes del formulario. Su catálogo real se registra en api-tickets; la entrada dummy solo sirve al laboratorio y no habilita producción. Exige `TICKETS_ADMINISTRAR` o `TICKETS_JUZGADO_BOLETAS_N_LEER`; el API vuelve a comprobar ambos controles en cada consulta.

[src/features/juzgado/pantallas/EspacioReimpresionesTransito.tsx](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/src/views/Platform/TransitReprintsWorkspace.tsx) permite escribir el número o pegar `N-1234567`, valida antes de enviar y consulta solo al pulsar el botón. Conserva la entrada ante errores, muestra su referencia y ofrece reintento. La placa se destaca para contrastar la boleta; vehículo, infractor, fecha, agente, artículos, importe y saldo de referencia aparecen en una tarjeta blanca adaptable. Al cambiar la entrada se retiran el detalle y PDF anteriores para no confundir documentos.

[src/features/juzgado/servicios/reimpresionesTransito.ts](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/src/platform/transit-reprints.ts) normaliza el número como texto de hasta 15 dígitos y valida la respuesta. `fn_consultarPlataforma` incorpora Bearer y permite bytes solo en la ruta PDF prevista. El BFF existente reenvía `GET /api/platform/transit-reprints/N/:numero[/pdf]` al API con `cache: no-store`, conserva HTTP/referencia y los encabezados del archivo, y marca la respuesta privada. No consultar Oracle desde Next ni hacer cálculos de multas en React.

La vista previa comprueba MIME `application/pdf` y firma `%PDF-`, crea un blob URL privado y lo revoca al reemplazar, cerrar o desmontar. Ofrece abrir en otra pestaña para usar la impresión del visor nativo y descargar con nombre seguro; no confirma que una impresión física haya ocurrido. Las peticiones se cancelan al desmontar y disponen de timeout. No persiste datos del infractor en localStorage ni necesita variables, montajes o enlaces públicos nuevos.

Actualizar api-tickets y luego el Panel; habilitar el módulo según [sql/juzgado/README.md](https://github.com/EMETRA/api-tickets/blob/9e2cd60aca0726bcd3b5861fbe5a1b96ec36bbf4/sql/juzgado/README.md). La cuenta Oracle del API necesita leer las fuentes heredadas y ejecutar sus calendarios. Objetos indirectos: BASEDATOS.EMT_REMISIONES, EMT_VEHICULOS, EMT_CONDUCTORES, EMT_DETALLES_INFRACCION y EMT_REGLAMENTO_DE_TRANSITO; ADMINSIAF.TB_REMISIONES_TEMP y TB_EMPLEADOS; ADMEMETRA.TB_EMPALME_AGENTES y FN_SUMAR_DIAS_HABILES; SEMANA_HABIL. El detalle y PDF conservan las reglas documentadas por el API; no liquidan pagos ni generan remisiones.

Validación local: `pnpm typecheck`, `pnpm build`, `pnpm test:integracion`. La prueba [test/integracion/reimpresion-n-browser.cjs](https://github.com/EMETRA/Sistema-tickets/blob/670c69364feb7e84dff997dc8e9644277a9d43f5/test/integracion/reimpresion-n-browser.cjs) necesita el build del Panel y `/tmp/reimpresion-n-ejemplo.pdf`, generado en el API con `node scripts/preview-reimpresion-n.cjs`, o una ruta indicada mediante `REIMPRESION_N_PDF`. Usa backend, sesión y datos ficticios; prueba bloqueo previo, número/serie, 404, errores con referencia, recuperación del PDF, bytes de descarga, nueva pestaña y anchos 1440/1024/390 sin desbordamiento. Queda validar una boleta real y la impresión en el entorno institucional.

## Reglas vigentes del detalle judicial

- Usa solo los permisos de la sesión `VIVI_JUZGADO_CONSULTAR`, `VIVI_JUZGADO_RECIBIR` y `VIVI_JUZGADO_RESOLVER`.
- Recepción exige sede activa y confirmación de papelería presencial; una actuación exige observación; la
  resolución exige fundamento y confirmación. El API obtiene actor, autoridad y fecha.
- Las solicitudes conservan `requestId`, clave de idempotencia y versión ante una respuesta incierta.
- El PDF de la resolución tiene su propio reintento, independiente de la resolución.
- El BFF `/api/JUZ01` permite solo rutas judiciales conocidas, reenvía el Bearer y no pone tokens en URLs.
  Los fallos de archivos se registran como `PANEL_ARCHIVO_ERROR`, con referencia y sin datos sensibles.

## Consulta del caso y análisis IA

El detalle organiza placa, estado, código y fecha en un resumen; navegación por
denuncia, análisis, defensa y actuaciones; tarjetas diferenciadas y presentación
adaptable. Las acciones de recepción/resolución quedan después de las evidencias
y la defensa. Se conservan permisos, idempotencia y confirmación de resoluciones.

Las fotografías y videos se previsualizan y pueden ampliarse en un diálogo
mediante la ruta autenticada existente. No hay URL pública ni JWT en parámetros. Se revocan URL blob al ocultar o sustituir la vista,
se cancelan peticiones al desmontar y solo se previsualizan PNG/JPEG/MP4 con MIME
coincidente. También se permite descargar.

El análisis muestra el resultado guardado y aporte por archivo, limitaciones,
versión/modelo/fechas y modo de observación histórico. No vuelve a ejecutar IA,
no rellena criterios no evaluados ni convierte su clasificación en resolución.
La defensa y la denuncia siguen visibles si el análisis devuelve error de consulta.

### Despliegue

Primero actualizar api-vivi_v2, permisos de consulta y api-tickets en el servidor
del backend. El servidor del front no necesita una copia de esos repositorios.
El actualizador se incluye en este repositorio, en
`scripts/actualizar-servicio-preservando.py`, y solo usa la biblioteca estándar
de Python 3.6 o posterior y Docker Compose v2 instalados en el servidor del front.

Desde la carpeta desplegada de **Sistema-tickets en el servidor del front**:

```bash
git pull --ff-only origin Dev
python3 scripts/actualizar-servicio-preservando.py sistema-tickets-web --comprobar
```

Si devuelve `CONFIGURACION_Y_MONTAJES_OK`, reconstruir y levantar el servicio:

```bash
python3 scripts/actualizar-servicio-preservando.py sistema-tickets-web
```

La confirmación final es `SERVICIO_ACTUALIZADO; montajes y redes conservados`.
La rama de integración de este repositorio es **Dev**; las APIs usan **QA**.
Usar el nombre real del contenedor si el despliegue lo cambió. El actualizador
conserva el proyecto, archivos Compose, montajes y redes/alias actuales. No usar
`down` ni eliminar volúmenes.

El script obtiene el proyecto, el servicio y todos los archivos Compose de las
etiquetas del contenedor existente; no necesita conocer las rutas del backend.
Si las rutas de los montajes resueltas por Compose difieren de las actuales,
se detiene antes de reconstruir o recrear. Corregir la configuración indicada
antes de volver a ejecutar. No cambiar al Compose base para evitar ese control.

Pruebas del actualizador, con Docker simulado y sin desplegar contenedores:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s test/despliegue -p '*_test.py' -v
```

### Comprobaciones

Prueba en navegador con backend controlado: análisis V5 complementario, fotografía
privada, Bearer, permisos, recepción con error/reintento, resolución y PDF
independientes, escritorio y móvil. Typecheck, compilación Next e integración.
No se usó una cuenta real ni se modificó un expediente de eme02.

### Ajustes para escritorio y tablet

La consulta utiliza el ancho disponible, sin el límite anterior de 1440 px.
A partir de 780 px de contenido real, denuncia/defensa y análisis se muestran en
columnas; en espacios menores se apilan. La grilla responde al contenedor,
incluyendo el espacio ocupado por la navegación lateral. Las acciones y datos
del expediente comparten una segunda grilla. Las pruebas de navegador cubren
1920, 1440, 1180, 1024, 768 y 390 px sin desbordamiento de la página.

«Ver evidencia» abre una vista dentro de la denuncia o defensa, para comparar
la imagen con el análisis. «Ampliar» utiliza el mismo archivo ya autorizado;
cerrar la ampliación conserva la vista. Se mantienen las descargas con Bearer,
la cancelación de peticiones y la liberación de URL de objetos.

La comparación de marca no se deduce del estado aprobado. Un resultado nuevo
sin indicio reconocible se presenta como «No se pudo determinar». Si una
coincidencia histórica no guardó un indicio, se presenta «Sin indicio visual
registrado» y se explica lo que informó la IA. No se corrigen ni reanalizan
silenciosamente los resultados anteriores. Esto requiere primero actualizar
api-tickets, que añade el campo GraphQL nullable `indicioMarca`.
