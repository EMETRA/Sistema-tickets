# Línea visual

Referencia de diseño: **Sistema Tickets — Propuesta UX, revisión 3**. Los colores y medidas salen de `src/compartido/tema/tokens.json` (`pnpm tokens`).

## Ajuste con la presentación aprobada

Referencia: **Sistema Tickets — Propuesta UX, revisión 3**, también entregada
como `Tickets.pptx` y sus cuatro partes. Se compararon las familias de pantallas
del inicio, formularios, listados y acceso con la presentación y su prototipo.
La captura P04 adjuntada en la revisión es la referencia directa del inicio del usuario. Para los otros perfiles se consultaron P05, P06 y P63–P65; para superficies y formularios, P01, P09, P11 y P34.

### Criterios compartidos

- Fondo del espacio de trabajo `#F4F6FB`; tarjetas blancas, borde azul grisáceo
  suave, radios y sombras consistentes.
- Superficie secundaria `#F8FAFF` para actividades y carga de archivos; los
  estados y alertas conservan sus colores y textos.
- Tipografía Montserrat y texto azul oscuro. Las familias heredadas de estilos
  utilizan la misma paleta que las plantillas nuevas.
- En el inicio, cabecera con acento azul, indicadores y dos columnas de trabajo.
  El usuario ve «Tus solicitudes y aplicaciones», cuatro indicadores, una fila
  de actividad/calendario y tres accesos: aplicaciones, crear ticket y métricas.
  No se añaden paneles de bandeja ni otra lista de aplicaciones a ese inicio.
  Los otros perfiles priorizan sus tickets y conservan las herramientas de su alcance.
- El menú principal del usuario tiene las cinco entradas de P04. «Más herramientas»
  conserva las funciones adicionales autorizadas; Ayuda y Cerrar sesión están al pie.
  El icono de campana abre el seguimiento real de tickets, sin inventar notificaciones.
- Las acciones recientes muestran operaciones confirmadas con aplicación, referencia,
  fecha y tiempo relativo; las creaciones de tickets abren su expediente. Los errores
  de métricas, bandeja y calendario son independientes y permiten reintentar.
- Búsqueda, filtros, resultados y paginación se agrupan en una tarjeta para
  que los listados mantengan una jerarquía visible.
- La carga de archivos utiliza una superficie tenue y admite Enter y Espacio.

Los datos, totales y accesos proceden de los servicios y permisos de cada usuario.
La composición se adapta a su contenido, incluidos los estados vacíos y errores.

### Atomic Design

`src/compartido/tema/tokens.css` define las superficies y medidas compartidas.
`src/compartido/tema/surfaces.scss` ofrece la receta de tarjeta para los organismos
existentes. Los átomos Text, Title y TextArea, las moléculas de tarjetas,
aplicaciones y adjuntos y las plantillas de trabajo comparten esas bases.

Los paneles de estadísticas y rendimiento, información, equipos, mantenimiento,
reportes y tickets tienen una superficie explícita: no heredan el fondo del
lienzo. Las reglas de composición propias del inicio están en
`src/components/templates/HomeOverview`.
`IconoEspacio` aporta los contornos con acento tenue; `RecentActions` y
`AgendaPreview` son organismos reutilizables. `HomeWorkspace` adapta los datos
al perfil, sin incluir valores de ejemplo en el producto.

### Tickets y aplicaciones (P07/P08, P10 y P12/P13)

- «Mis tickets» reúne búsqueda por código/asunto/persona, filtros de estado y
  asignación, actualización y paginación en una tarjeta blanca. Las columnas son
  código, asunto, creador, estado, responsable y fecha. La paginación de diez filas
  organiza el conjunto autorizado recibido; no sustituye los filtros del API.
- Código y asunto abren `/mis-tickets/[ticketId]`, una página enlazable con
  conversación, historial y archivos. El borrador se conserva al cambiar de
  pestaña o fallar el envío. Las pestañas admiten flechas, Inicio y Fin. La
  información lateral procede del ticket y las descargas usan sus enlaces reales.
- El historial conserva fecha, actor, acción y valores anteriores/nuevos. Los
  actores conocidos muestran su nombre; los restantes conservan su ID, sin
  inventar identidades. Los errores permiten reintentar cada consulta.
- La vista rápida del inicio y de asignación comparte el mismo organismo. Se
  mantienen el alcance de lectura del API, las confirmaciones administrativas,
  la cancelación con opción de deshacer y las acciones existentes por rol.
- «Aplicaciones y secciones» utiliza tarjetas blancas uniformes, iconos azules
  sobre superficie tenue y «Ingresar» al pie. Conserva el catálogo autorizado y
  sus rutas de secciones/módulos; no añade accesos por apariencia. `IconoEspacio`
  incluye los contornos de Jurídico (`gavel-solid`) y Comunicación
  (`file-lines-regular`) de P07; los otros iconos conservan el registro existente.

El ajuste es del frontend: no requiere SQL, variables ni cambios adicionales en
las APIs. Las capturas de validación usan datos ficticios del laboratorio.

### Verificación

```bash
pnpm typecheck
pnpm test:integracion
pnpm exec next build --webpack
node scripts/verificar-cobertura-redisenio.cjs
node test/integracion/redisenio-browser.cjs
node test/integracion/plataforma-browser.cjs
node test/integracion/tickets-aplicaciones-browser.cjs
node test/integracion/aplicaciones-fuentes-browser.cjs
```

El recorrido de fidelidad requiere iniciar el laboratorio local en otra terminal:

```bash
pnpm laboratorio:simulado
TICKETS_LAB_TEST_URL=http://127.0.0.1:3030 node test/integracion/fidelidad-browser.cjs
```

Ese recorrido comprueba siete perfiles, superficies calculadas por el navegador,
composición P04 (títulos, orden, cuatro métricas, dos paneles y tres accesos),
menú de cinco entradas, pintado inicial de su entrada activa en la captura (sin
redimensionar), enlaces de accesos/ayuda/seguimiento y un fallo parcial
que no oculta el calendario ni fabrica ceros. También comprueba ausencia de
desbordamiento a 1920, 1440, 1024, 768 y 390 píxeles y adjuntos por teclado. Las capturas se guardan en
`QA_SCREENSHOT_DIR`, o `/tmp/tickets-fidelidad` por defecto. Usa datos ficticios
y únicamente acepta una dirección de loopback del laboratorio.

El recorrido general comprueba los 16 módulos y la navegación, las dos
confirmaciones y la conservación del formulario. Incluye una regresión del
panel de rendimiento del técnico para verificar su fondo blanco.

`tickets-aplicaciones-browser.cjs` comprueba búsqueda, filtros, paginación,
enlace directo y regreso al listado, pestañas por teclado, lectura del historial,
vista rápida del inicio, adjuntos, conservación del comentario ante un error y
reintento tras un envío fallido antes de guardar,
aislamiento de tickets ajenos y navegación de aplicaciones a módulos. Guarda
capturas de escritorio, tableta y móvil en `QA_SCREENSHOT_DIR` y verifica que no
haya desbordamiento del documento. La tabla puede desplazarse horizontalmente
en pantallas estrechas. Requiere compilar primero y Chromium local.

### Despliegue

Actualizar el frontend después de aprobar la PR hacia Dev y reconstruirlo con
`scripts/actualizar-servicio-preservando.py`, usando el contenedor real del Panel.
Se conservan Compose, redes y montajes actuales. La ampliación compatible de `/platform/metrics` en api-tickets añade
`pendientesRespuesta`, `sinAsignar`, `sinPrimeraAtencion`, nombres de aplicaciones y
`actividadTickets` cuando se pide `inicio=true`. El inicio del usuario consulta
`scope=creados`. Pendientes de respuesta significa solicitudes en estado 1/2 sin
primera atención; no se confunde con el contador de asignados. Todos los KPI se
refieren a tickets creados en los últimos 30 días y su estado actual.

Actualizar también esa PR de api-tickets para disponer de los indicadores nuevos.
Con un API anterior se muestra «— / Sin dato disponible» en los campos ausentes.
No se requieren tablas, SQL ni variables nuevas para este ajuste; la migración de
esquemas de Tickets sigue siendo un trabajo separado. La consulta SAT conserva
la configuración `SAT_MUNI_WS_*` documentada en api-tickets.

## Revisión de aplicaciones (noviembre de 2026)

La referencia visual de consulta de vehículos es P42 de la presentación aprobada
(revisión 3): parámetros y resultado en una tarjeta, resumen lateral y acciones.
Se sustituyeron las tarjetas de métricas por campos de lectura que se ajustan al
contenido. La consulta conserva los parámetros si SAT falla y muestra qué uso y
placa corresponden al resultado. Los datos de las capturas son ficticios.

### Correcciones verificadas

| Módulo | Hallazgo y ajuste |
| --- | --- |
| Vehículos SAT | Composición P42, campos agrupados, resumen, validación y reintento. El API decodifica entidades XML restantes en los textos de SAT, preservando ceros iniciales y sin interpretar HTML. |
| Visa de nómina | La ruta buscaba `response.data.visaNominaExportExcel`, aunque el cliente ya entregaba `response.visaNominaExportExcel`. Se corrigió la descarga y se retiraron las alertas de simulación. |
| Reporte general RRHH | Se corrigió el título que decía «Tareas completadas», se añadió reintento de catálogos y validación visible. Admite fechas opcionales en pareja, como el API. Los filtros y campos elegidos se conservan ante un error. |
| Funciones por usuario | Los hooks esperaban otro objeto alrededor de los catálogos/permisos y mostraban selectores vacíos. El botón Copiar solo simulaba éxito: ahora consulta/guarda/copia mediante las operaciones existentes del API, con confirmaciones y éxito únicamente tras respuesta confirmada. |
| Anulados | Se corrigieron los sobres de respuesta de tipos, consulta y Excel y los hooks que usaban `fetch` sin Bearer, causando 401. Ahora utilizan el cliente autenticado común. Se valida el orden de fechas antes de consultar. |
| Manuales | Se corrigió el sobre de respuesta de manual individual y lista disponible; agrupados/categorías ya usaban el contrato correcto. |
| Exportar reporte semanal | El botón solo escribía en consola. Ahora filtra reportes existentes y descarga el Excel de un reporte seleccionado, sin inventar un exportador por rango que el API no ofrece. |
| Reporte guardado | Un acceso directo mostraba éxito sin reporte y siempre pintaba VERDE. Ahora exige resultado confirmado, utiliza su estado real y las observaciones guardadas. |
| Procesos LPR | Los errores ya son visibles, conservando parámetros y evitando un segundo envío mientras el primero está en curso. |
| Notificar documento | El fallo de envío se muestra también en la vista previa; conserva datos/PDF, bloquea duplicados mientras está enviando y no registra el resultado privado en consola. |

Las rutas BFF de MOD01/04/05/06/07/08 devuelven errores correlacionados con una
referencia, conservan la distinción entre sesión expirada (401), falta de permiso
(403) y fallo de consulta (502), y no muestran SQL, respuestas internas ni stack.
Los diagnósticos del servidor usan `PANEL_MODULO_FALLIDO`, operación y códigos.

### Recorridos y límites

Se mantiene el manifiesto de 16 módulos. MOD01, los dashboards por proyecto y
colaborador, Comunicación y Juzgado conservan sus rutas e integraciones existentes.
La regresión general recorre los 16 módulos; las pruebas de CMS y Juzgado siguen
separadas. La revisión de contratos administrativos abarca 29 documentos GraphQL,
incluidas las dos operaciones de funciones incorporadas al formulario.

**MOD13 — búsqueda por nombre sigue pendiente de integración.** Su código anterior
devolvía un resultado ficticio y un supuesto diagnóstico Oracle. Se retiró esa
simulación y se ofrece la consulta SAT por placa. No se implementó una consulta
SQL contra tablas de multas sin su contrato real; este punto no está cerrado.

Las pruebas no consultan Oracle, SAT institucional, SMTP ni datos de empleados.
Por tanto, no certifican catálogos reales, privilegios Oracle, certificados o
disponibilidad de servicios en eme02. ADMINSIAF y los datos de empleados conservan
sus propietarios actuales. No se requiere crear o modificar tablas.

### Pruebas reproducibles

Con ambos repositorios disponibles, instalar sus dependencias de desarrollo y:

```bash
## En api-tickets: metadatos reales de Nest, sin iniciar servicios ni conectar DB.
node scripts/validar-contrato-panel.cjs --panel=../Sistema-tickets
npm test -- --runInBand
npm run build

## En Sistema-tickets:
npm run typecheck
node --test test/integracion/*.test.cjs
npm run build -- --webpack
node test/integracion/modulos-browser.cjs
node test/integracion/redisenio-browser.cjs
```

`modulos-browser.cjs` genera el esquema a partir del código de `api-tickets`,
valida consultas y variables contra ese esquema y utiliza servicios ficticios
con Next y sus BFF reales. Comprueba descargas de nóminas/RRHH/anulados/semanales,
catálogos y consulta/guardar/copiar permisos, dos confirmaciones administrativas,
manuales, fallos/reintentos y adaptación de SAT a 1440/1024/390 píxeles.
`TICKETS_API_SOURCE` permite indicar otra ubicación del repositorio del API.

### Configuración que debe conservarse en eme02

No se amplían permisos ni se activan bypass. RRHH valida perfiles autorizados por
`MOD05_ROLES_RRHH` / `MOD05_ROLES_RRHH_IDS`; las escrituras de permisos corporativos
validan `MOD06_ROLES_ADMIN` / `MOD06_ROLES_ADMIN_IDS`. Ser administrador del Panel
no sustituye automáticamente estas autorizaciones. Si se recibe 403, comprobar
estas listas con los responsables y conservar sus entradas existentes.

La auditoría de funciones utiliza la tabla existente de
`ADMEMETRAAUDITORIA.TB_BITACORA_FUNCIONES_USUARIO`. Guardar/copiar y su bitácora
usan la misma transacción y conexión: un fallo de auditoría revierte la escritura.
El API ya no devuelve éxito sin esa bitácora cuando está habilitada.

Integrar primero la PR del API hacia QA y después la del Panel hacia Dev; usar
el actualizador `scripts/actualizar-servicio-preservando.py` de cada repositorio
con el nombre real de su contenedor. La actualización de servicios debe conservar
los Compose, certificados, redes y montajes actuales. Estas PR no despliegan.
