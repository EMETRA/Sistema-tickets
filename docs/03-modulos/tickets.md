# Tickets

Creación, listados, conversación, adjuntos (Word, Excel, PDF e imágenes), asignación, etiquetas y resolución.

Código: `src/features/tickets`. Casos de uso: [CU-04](#cu-04), [CU-05](#cu-05), [CU-06](#cu-06).

<a id="cu-04"></a>

## CU-04 · Crear ticket y consultar listados

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Comprobar acceso y cargar catálogos.
2. Completar solicitud y archivos.
3. Validar y enviar creación al BFF.
4. Mostrar el registro confirmado.
5. Consultar tickets propios o cola autorizada.

```mermaid
flowchart TD
  inicio["Comprobar acceso y cargar catálogos"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Completar solicitud y archivos"]
  control -->|Sí| paso1
  paso2["Validar y enviar creación al BFF"]
  paso1 --> paso2
  paso3["Mostrar el registro confirmado"]
  paso2 --> paso3
  paso4["Consultar tickets propios o cola autorizada"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Catálogo vacío impide una selección válida y debe informarse.
- Error de creación conserva el formulario.
- No mostrar null como referencia ni asumir IDs fijos de estado.

**Objetos y persistencia**

Indirecto: ADMEMETRAIT.TB_TICKET, TB_TICKET_ESTADO, TB_TICKET_CATEGORIA, TB_TICKET_PRIORIDAD y adjuntos, a través de api-tickets.

**Archivos involucrados**

- [src/app/(dashboard)/mis-tickets/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/mis-tickets/page.tsx)
- [src/app/(dashboard)/tickets-creation/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/tickets-creation/page.tsx)
- [src/app/(dashboard)/tickets/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/tickets/page.tsx)
- [src/app/api/catalogs/categories/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/catalogs/categories/route.ts)
- [src/app/api/catalogs/priorities/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/catalogs/priorities/route.ts)
- [src/app/api/catalogs/statuses/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/catalogs/statuses/route.ts)
- [src/app/api/ticket-categories/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-categories/route.ts)
- [src/app/api/ticket-priorities/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-priorities/route.ts)
- [src/app/api/ticket-statuses/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-statuses/route.ts)
- [src/app/api/tickets/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/tickets/route.ts)
- [src/app/api/tickets/usuario/[userId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/tickets/usuario/%5BuserId%5D/route.ts)
- [src/features/tickets/pantallas/Tickets/Tickets.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Tickets/Tickets.tsx)
- [src/features/tickets/pantallas/CreacionTickets/CreacionTickets.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/TicketsCreation/TicketsCreation.module.scss)
- [src/features/tickets/pantallas/CreacionTickets/CreacionTickets.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/TicketsCreation/TicketsCreation.tsx)
- [src/features/tickets/pantallas/CreacionTickets/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/TicketsCreation/index.tsx)

<a id="cu-05"></a>

## CU-05 · Conversar en un ticket y abrir adjuntos Word, Excel, PDF o imagen

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Abrir detalle y cargar conversación e historial.
2. Escribir comentario y adjuntar archivos.
3. Enviar mensaje conservando datos ante fallo.
4. Solicitar archivo mediante ruta protegida.
5. Mostrar visor compatible o descarga alternativa.

```mermaid
flowchart TD
  inicio["Abrir detalle y cargar conversación e historial"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Escribir comentario y adjuntar archivos"]
  control -->|Sí| paso1
  paso2["Enviar mensaje conservando datos ante fallo"]
  paso1 --> paso2
  paso3["Solicitar archivo mediante ruta protegida"]
  paso2 --> paso3
  paso4["Mostrar visor compatible o descarga alternativa"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Comentario no debe requerir doble confirmación administrativa.
- NO_DISPONIBLE se correlaciona por referencia sin perder texto.
- Archivo sin permiso o inexistente no abre un visor vacío definitivo.
- No enviar el documento a conversores públicos.

**Objetos y persistencia**

Indirecto: TB_TICKET_MENSAJE, TB_TICKET_MENSAJE_ARCHIVO, TB_TICKET_ADJUNTO y TB_TICKET_HISTORIAL en ADMEMETRAIT; vista Office generada por backend con librerías locales.

**Archivos involucrados**

- [src/app/(dashboard)/mis-tickets/[ticketId]/page.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/%28dashboard%29/mis-tickets/%5BticketId%5D/page.tsx)
- [src/app/api/platform/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/b29ea52c21307f21bb49041ba2e8f76fb8080f44/src/app/api/platform/%5B...path%5D/route.ts)
- [src/app/api/ticket-attachments/[ticketId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-attachments/%5BticketId%5D/route.ts)
- [src/app/api/ticket-history/[ticketId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-history/%5BticketId%5D/route.ts)
- [src/app/api/ticket/[id]/attachments/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/attachments/route.ts)
- [src/app/api/ticket/[id]/history/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/history/route.ts)
- [src/app/api/ticket/[id]/messages/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/messages/route.ts)
- [src/app/api/ticket/[id]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket/%5Bid%5D/route.ts)
- [src/features/tickets/pantallas/Tickets/VistaTicket.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Tickets/TicketView.tsx)

<a id="cu-06"></a>

## CU-06 · Asignar, etiquetar y resolver tickets

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Consultar cola y responsables disponibles.
2. Revisar asignación y confirmar la acción requerida.
3. Agregar etiquetas desde el input de selección.
4. Ejecutar transición permitida.
5. Exigir etiqueta antes de resolver.

```mermaid
flowchart TD
  inicio["Consultar cola y responsables disponibles"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Revisar asignación y confirmar la acción requerida"]
  control -->|Sí| paso1
  paso2["Agregar etiquetas desde el input de selección"]
  paso1 --> paso2
  paso3["Ejecutar transición permitida"]
  paso2 --> paso3
  paso4["Exigir etiqueta antes de resolver"]
  paso3 --> paso4
```

**Excepciones y alternativas**

- Ticket sin etiqueta no se resuelve.
- Confirmación para otra acción no se reutiliza.
- Responsable no autorizado no aparece como asignación válida.

**Objetos y persistencia**

Indirecto: TB_TICKET, TB_TK_TICKET_CONTROL, TB_TICKET_TAG y TB_TICKET_TAG_REL; comandos y confirmaciones de api-tickets.

**Archivos involucrados**

- [src/api/hooks/useAddTagToTicket.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/api/hooks/useAddTagToTicket.ts)
- [src/api/hooks/useRemoveTagFromTicket.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/api/hooks/useRemoveTagFromTicket.ts)
- [src/app/api/ticket-tag-catalog/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-tag-catalog/route.ts)
- [src/app/api/ticket-tags/[ticketId]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/ticket-tags/%5BticketId%5D/route.ts)
- [src/features/tickets/pantallas/EspacioAsignaciones.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Platform/AssignmentsWorkspace.tsx)
- [src/features/tickets/pantallas/Tickets/VistaTicket.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/Tickets/TicketView.tsx)

## Clasificador de etiquetas

El clasificador del ticket usa un campo con chips: escribir para buscar, Enter para agregar y × o Retroceso con el campo vacío para quitar. El administrador puede elegir «Crear» para un nombre nuevo desde el mismo campo; la creación requiere doble confirmación y luego hay que guardar la clasificación del ticket. Los técnicos seleccionan etiquetas existentes.

## Detalle de tickets, comentarios y adjuntos

El API coordinado corrige la diferencia entre el `ID` numérico revisado y el `ID` de texto que ejecuta GraphQL. Conserva las dos confirmaciones y la comprobación de integridad. También corrige la lectura de la primaria `"id"` de adjuntos, confirmada en Oracle.

Se retiraron los hooks, operaciones GraphQL y la ruta BFF antigua de `ticketComments`/`addTicketComment`, sin consumidores en las pantallas actuales y sin soporte en el API. La conversación usa `ticketMessages`/`sendTicketMessage`. La revisión del contrato incluye ahora todas las operaciones de tickets.

Cambios del Panel:

- Un ticket cuyo código es NULL muestra `#21 · Título` y su número en el listado.
- Las acciones de administración usan el permiso efectivo del contexto de plataforma, incluyendo cuentas con perfil `USER_ADMIN`. Los botones se corresponden con el estado del ticket y el responsable; el API continúa verificando el alcance y las versiones. Si falla una acción, se puede actualizar el detalle conservando el borrador de conversación.
- El envío identifica la acción como **Enviar un comentario al ticket** y pide también el nombre del remitente. Un nombre ausente se presenta como «Usuario N» para evitar errores al construir el avatar.
- Cancelar la confirmación conserva el borrador y los archivos sin presentarlo como un fallo de envío. Ante un error de envío se conservan ambos para reintentar.
- Los archivos seleccionados se copian antes de limpiar el input, para que una actualización diferida de React no pierda la selección.
- El visor presenta la referencia de error para su seguimiento, permite reintento y distingue acceso denegado de archivo no disponible. Cada ticket reinicia su estado de detalle al cambiar de ID.

### Comprobación local

```bash
npm run typecheck
npm run test:integracion
npm run build
node test/integracion/ticket-admin-browser.cjs
node test/integracion/tickets-aplicaciones-browser.cjs
```

El recorrido de administrador usa el Panel y BFF compilados, una sesión con perfil `USER_ADMIN` y administración efectiva. Comprueba código nulo, nombre ausente, dos confirmaciones antes de enviar, cancelación sin pérdida del borrador y conservación de texto/archivos ante un fallo multipart controlado. El visor usa el lector compilado real del API y una fuente Oracle ficticia que exige la primaria entrecomillada; verifica la descarga byte a byte y un 403 sin consultar metadatos del archivo. Se revisan 1440/1024/390 px. La coerción y vinculación de la confirmación se verifican separadamente en las pruebas del API con el DTO y la ejecución de GraphQL reales. No se usa Oracle institucional ni archivos reales del usuario.

## Etiquetas de trabajo y reportes de Tickets

En la ficha se incorpora **Clasificación del trabajo**, después de la asignación.
El técnico responsable puede buscar etiquetas, seleccionar hasta diez y guardar
el conjunto. La búsqueda admite textos sin acentos. Se distingue lo guardado de
los cambios pendientes; resolver queda deshabilitado hasta tener al menos una
etiqueta guardada y sin cambios pendientes. El API repite todas las comprobaciones.

Los administradores pueden clasificar tickets asignados, con las dos
confirmaciones existentes. Cancelar una confirmación conserva la selección. Un
fallo conserva el borrador de etiquetas, muestra el mensaje y referencia si
existe y permite reintentar. Un conflicto de versión ofrece recuperar la
clasificación guardada, indicando que descarta la selección pendiente.

Las etiquetas se ven en lectura para quien solo puede consultar el ticket y
cuando está finalizado. Cada guardado aparece en el historial con los nombres
anteriores y nuevos. Los comentarios y los adjuntos conservan su flujo.

Los administradores acceden desde **Métricas → Por técnico y etiqueta** a:

- Filtros por período, técnico y etiqueta, con días inclusivos de Guatemala.
- Tickets resueltos únicos y agrupaciones por técnico/etiqueta.
- Detalle paginado con enlaces a las fichas de los tickets.
- CSV del resumen completo, con UTF-8/BOM, separador punto y coma, comillas
  escapadas y protección de textos que puedan interpretarse como fórmulas.

El período corresponde a la fecha de cierre. Un ticket con varias etiquetas
cuenta en cada una, pero solo una vez en el total general. La clasificación se
guarda al resolver y no cambia por una modificación posterior del catálogo.
Los cierres anteriores sin esa copia se identifican como «Sin clasificación
histórica»; no se les atribuyen etiquetas nuevas retrospectivamente.

### Actualización

No requiere tablas ni permisos nuevos. Cargar si hace falta el catálogo de
ejemplo con `api-tickets/sql/tickets/qa/etiquetas_trabajo.sql` como script en la
conexión QA habitual. Contiene únicamente INSERT de etiquetas faltantes.
Después reconstruir primero api-tickets desde QA y este Panel desde Dev con los
actualizadores habituales. No cambian los montajes ni las variables de entorno.

La especificación del API y el tratamiento de históricos están en
`api-tickets/docs/TICKETS_ETIQUETAS_Y_REPORTES.md`.

```bash
pnpm run typecheck
pnpm run test:integracion
pnpm run build
node test/integracion/ticket-etiquetas-browser.cjs
node test/integracion/ticket-admin-browser.cjs
```

El laboratorio local también incorpora clasificación, cierre obligatorio y el
contrato del reporte, con datos ficticios. Sus pruebas no consultan Oracle real.

## Word y Excel en los adjuntos de Tickets

El visor del ticket admite DOCX y DOC, además de XLSX y XLS. Funciona desde los
adjuntos del ticket y de sus comentarios. Mantiene el acceso autorizado al ticket
y la descarga del archivo original.

- Word: lectura con títulos, párrafos, listas y tablas para DOCX; contenido
  principal como texto para DOC antiguo. La presentación puede diferir del
  original y el visor lo indica.
- Excel: pestañas por hoja, coordenadas de celda y páginas de 50 filas. Las
  pestañas admiten flechas, Inicio y Fin desde el teclado. Los valores se muestran
  como texto; no se ejecutan macros ni se recalculan fórmulas.
- Documento dañado, protegido o demasiado grande: muestra el motivo y permite
  descargar el original o reintentar. La descarga sigue disponible si falla la
  conversión.

`VisorArchivo` obtiene el archivo mediante la ruta privada existente y solicita
`/api/platform/tickets/:ticketId/files/:fileId/preview` para Office. El BFF conserva
la autorización y no cachea el JSON. `VistaPreviaOficina`, dentro del organismo del
visor, presenta Word en un iframe sin permisos y con CSP restrictiva. Excel usa
una tabla con desplazamiento interno, sin insertar HTML de celdas.

La conversión ocurre en api-tickets; los documentos no se envían a visores
públicos de Microsoft o Google. El API admite hasta 10 MB de entrada para la
conversión; limita hojas, filas, columnas y texto, e informa si la vista es
parcial. Las imágenes, gráficos y formatos complejos pueden no conservarse;
siempre puede consultarse el original con su aplicación.

### Actualización y validación

Actualizar y reconstruir primero api-tickets y después este Panel con los
actualizadores existentes. Mantener el montaje de adjuntos del API. No requiere
SQL ni variables de entorno nuevas. La especificación de formatos y límites
completos está en `api-tickets/docs/VISOR_WORD_EXCEL.md`.

```bash
pnpm run typecheck
pnpm run test:integracion
pnpm run build
node test/integracion/office-preview-browser.cjs
```

El recorrido de navegador necesita el API compilado en `../api-tickets` o la ruta
indicada por `TICKETS_API_SOURCE`. Usa exclusivamente documentos sintéticos,
archivos temporales y conexiones de loopback. Recorre DOC/DOCX, XLS/XLSX, cambios
de hoja con teclado, paginación, descarga idéntica al original, fallo/reintento y
rechazo de otro usuario. Captura las vistas en 1440, 1024 y 390 px. Oracle real y
los servicios institucionales no se contactan.
