# PMT

Revisión de reportes Avísame y copia de evidencias de multas.

Código: `src/features/pmt`. Casos de uso: [CU-PMT-01](#cu-pmt-01), [CU-PMT-02](#cu-pmt-02).

<a id="cu-pmt-01"></a>

## CU-PMT-01 · Revisar reportes Avísame desde PMT

**Actor:** Revisor PMT autorizado. **Precondiciones:** catálogo activo, permisos explícitos y reporte REVISION_PMT_V1.

**Flujo:** consultar cola/expediente → reservar 15 minutos → revisar lugar, placa y cada foto/video → fundamentar → IMPONER o DESCARTAR. Imponer valida emisor/talonario y registra causa PMT, multa, auditoría y recibo en una transacción. Descartar archiva conservando evidencia y fundamento.

```mermaid
flowchart TD
  cola["Reportes pendientes o reserva vencida"] --> reserva{"Reserva propia y vigente"}
  reserva -->|No| conflicto["Actualizar o tomar otro reporte"]
  reserva -->|Sí| revisar["Verificar evidencia, fecha, lugar y placa"]
  revisar --> decision{"Decisión fundamentada"}
  decision -->|Descartar| archivo["Archivar y auditar; sin multa"]
  decision -->|Imponer| tx["SP institucional, causa PMT y recibo: un COMMIT"]
  tx --> worker["Mismo formato de multas; evidencia adjunta"]
  tx -->|Fallo| rollback["Revertir emisión y consultar estado"]
```

**Excepciones:** sin permiso no se carga el formulario; otra reserva/versión/vencimiento genera conflicto. Falta de evidencia, emisor, talonario o almacenamiento preparado bloquea imponer. La corrección de placa/falta solo se habilita por configuración y conserva el reporte original. Respuesta perdida: consultar estado y recuperar el mismo requestId, sin crear otra multa.

**Configuración pendiente de definición operativa:** emisor REVISOR/INSTITUCIONAL y habilitación de correcciones. La emisión queda bloqueada si no se elige un modo. La aceptación sobre Oracle y teléfonos/SMTP reales se realiza en QA.

**Objetos de DB:** Sin acceso Oracle directo. API-tickets utiliza revisiones PMT, denuncias/evidencias, agente/talonario y auditoría; el navegador solo recibe el expediente autorizado.

**Archivos involucrados:** [src/features/pmt/pantallas/EspacioPmtVivi.tsx](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/views/Platform/ViviPmtWorkspace.tsx), [src/features/pmt/pantallas/EspacioPmtVivi.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/views/Platform/ViviPmtWorkspace.module.scss), [src/compartido/configuracion/registroApp.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/config/app-registry.ts), [test/integracion/vivi-pmt-browser.cjs](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/test/integracion/vivi-pmt-browser.cjs).

<a id="cu-pmt-02"></a>

## CU-PMT-02 · Consultar la copia de evidencias de una multa emitida

**Actor:** Revisor PMT con acceso al expediente. **Precondiciones:** multa confirmada y caso consultable. **Flujo:** abrir el expediente con multa → leer número/placa y estado separado de evidencias → si está pendiente, conservar la multa y consultar estado actual después del reintento del API → confirmar el mensaje de copia completada. Nunca se vuelve a imponer para repetir una copia.

```mermaid
flowchart TD
  expediente["Expediente con multa"] --> estado{"Estado de copia"}
  estado -->|PUBLICADO| copia["Evidencias copiadas al archivo de la remisión"]
  estado -->|PENDIENTE o EN_PROCESO| espera["Multa conservada; el API reintenta la copia"]
  espera --> consulta["Consultar estado actual: GET"]
  consulta --> estado
  estado -->|NO_PROGRAMADA| revision["Solicitar revisión del registro"]
```

**Excepciones:** una respuesta incierta conserva el fundamento y exige consultar el caso antes de reenviar la decisión. Falta de almacenamiento bloquea nuevas imposiciones con explicación; revisar/descartar permanecen disponibles según permiso. Una copia pendiente no se presenta como multa inexistente ni como correo entregado.

**Objetos de DB:** sin SQL directo; el API consulta ADMEMETRAIT.TB_TK_PMT_EVIDENCIAS y comprueba revisión/caso. El Panel solo recibe estado, intentos, código y fecha, sin rutas privadas ni hashes. **Archivos involucrados:** [src/features/pmt/pantallas/EspacioPmtVivi.tsx](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/views/Platform/ViviPmtWorkspace.tsx), [test/integracion/vivi-pmt-browser.cjs](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/test/integracion/vivi-pmt-browser.cjs).

<a id="avisame-pmt"></a>

## Bandeja PMT de Avísame

Ruta /home/pmt/formularios/pmt-avisame, componente registrado en APP_REGISTRY y catálogo de la API. El gate comprueba permiso antes de montar consultas/formulario. Cola paginada, visor privado, reserva temporal y decisión fundamentada usan los componentes y estilos existentes. El BFF solo transmite identidad Bearer y confirmaciones, sin exponer rutas privadas.

La respuesta incierta conserva el fundamento, bloquea repetir e invita a consultar el caso. La API decide permisos, vigencia y unicidad de la multa. USER_ADMIN usa el circuito de dos confirmaciones. Correo y PDF de la multa mantienen su formato; las evidencias son adjuntos. Las decisiones de emisor/corrección proceden del API.

Código verificado: `020eba03b650968a7490f7fae5b9d5856d32e3a8`. Archivos: [src/features/pmt/pantallas/EspacioPmtVivi.tsx](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/views/Platform/ViviPmtWorkspace.tsx), [src/compartido/plataforma/cliente.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/platform/client.ts), [src/app/api/platform/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/app/api/platform/[...path]/route.ts), [docs/AVISAME_PMT.md](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/docs/AVISAME_PMT.md).

### Estado de copia de las evidencias

La configuración del API incluye `evidenciasConfiguradas`; si falta almacenamiento, la bandeja explica el motivo y bloquea imponer, manteniendo la revisión/descartado. El backend vuelve a exigirlo antes de emitir. Tras confirmar una multa se muestra por separado `publicacionEvidencias`: PUBLICADO confirma la copia al archivo de la remisión, PENDIENTE/EN_PROCESO mantienen el número de multa y explican el reintento automático. NO_PROGRAMADA requiere revisión del registro. No mostrar una copia pendiente como fallo de emisión ni habilitar otra imposición para resolverla.

Consultar estado actual usa GET: no copia, manda correo ni crea otra multa. Los reintentos de copia pertenecen al publicador persistente de api-tickets, posterior al COMMIT. El navegador no recibe claves ni rutas de evidencia y no intenta mover archivos. La prueba de Chromium cubre bloqueo por montaje pendiente, activación, copia pendiente, respuesta perdida y actualización a PUBLICADO sin una segunda multa, a 1440/1024/390 píxeles. Archivos: [src/features/pmt/pantallas/EspacioPmtVivi.tsx](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/src/views/Platform/ViviPmtWorkspace.tsx), [test/integracion/vivi-pmt-browser.cjs](https://github.com/EMETRA/Sistema-tickets/blob/020eba03b650968a7490f7fae5b9d5856d32e3a8/test/integracion/vivi-pmt-browser.cjs).

## Formulario de revisión PMT

Ubicación: Aplicaciones PMT → Formularios → Revisión PMT de Avísame (`/home/pmt/formularios/pmt-avisame`). El catálogo y los permisos provienen de api-tickets. Preparar el catálogo/permisos y la estructura PMT antes de habilitarlo; el BFF mantiene el token Bearer, confirmaciones administrativas y respuestas privadas sin caché.

La bandeja filtra pendientes, en revisión, con multa y descartados; busca por prefijo del código o placa y pagina de 30. Un reporte muestra placa, fecha/hora/lugar declarados, referencia, observaciones y evidencias. El mapa externo recibe solo el punto; los archivos se descargan por BFF autenticado y se muestran con object URLs revocadas al salir. No se publica la URL privada del archivo ni la identidad del denunciante.

El agente toma una reserva de 15 minutos y puede renovarla o devolver el caso. Para decidir debe tener reserva propia vigente, confirmar cada evidencia y fundamentar la decisión. Imponer requiere además el permiso específico y configuración de emisor. El API controla concurrencia, versión, estado y autoridad; el navegador no envía identidad de empleado/agente.

El servidor puede habilitar la corrección de placa/infracción, conservando lo originalmente reportado. Si no está habilitada, esos datos no se envían como modificaciones. Una respuesta incierta conserva el fundamento, bloquea repetir la decisión e invita a consultar el estado actual. El recibo y requestId existentes evitan duplicar la multa. USER_ADMIN usa el mismo circuito de dos confirmaciones del resto de la plataforma.

La confirmación de multa aclara que entrará al procedimiento ordinario de notificación. La plantilla de correo y cédula PDF son las de las demás multas; las evidencias se agregan como adjuntos.

Prueba de navegador: `test/integracion/vivi-pmt-browser.cjs` con API/archivo ficticios, autorización previa, reserva, evidencia privada, decisión y recuperación de respuesta perdida sin duplicar; tamaños 1440, 1024 y 390. No conecta a Oracle, SAT ni SMTP. La aceptación institucional y decisiones de configuración quedan para QA.

El bootstrap comprueba `evidenciasConfiguradas`. Si es falso, se puede revisar/descartar, pero imponer queda bloqueado con un mensaje de almacenamiento pendiente. La respuesta de decisión y el expediente muestran `publicacionEvidencias` de forma separada: una multa MULTADA conserva su número aunque la copia siga PENDIENTE/EN_PROCESO. El API reintenta la copia con el mismo manifiesto; el botón Consultar estado actual solo lee el estado. PUBLICADO confirma la copia al archivo de la remisión; NO_PROGRAMADA solicita revisar un registro sin trabajo de copia. Ninguno de estos estados certifica entrega del correo.
