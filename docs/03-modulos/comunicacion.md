# Comunicación

Noticias del Portal y notificación de documentos jurídicos.

Código: `src/features/{comunicacion,notificaciones}`. Casos de uso: [CU-20](#cu-20).

<a id="cu-20"></a>

## CU-20 · Administrar noticias y notificar documentos jurídicos

**Actor:** Usuario del Panel según su alcance.

**Precondiciones y entrada:** Sesión válida y capability o permiso del módulo; backend correspondiente configurado.

**Flujo y resultado**

1. Comprobar permisos y cargar catálogos.
2. Preparar contenido o documento.
3. Revisar destinatario o publicación.
4. Confirmar y enviar comando.
5. Mostrar resultado y referencia sin duplicar la acción.

```mermaid
flowchart TD
  inicio["Comprobar permisos y cargar catálogos"]
  control{"Entrada y autorización válidas"}
  inicio --> control
  control -->|No| rechazo["Informar la excepción descrita; no completar la operación"]
  paso1["Preparar contenido o documento"]
  control -->|Sí| paso1
  paso2["Revisar destinatario o publicación"]
  paso1 --> paso2
  paso3["Confirmar y enviar comando"]
  paso2 --> paso3
  paso4["Mostrar resultado y referencia sin duplicar la acción"]
  paso3 --> paso4
```

**Identificar creación y última actualización de una noticia**

El listado incluye «Autor editorial» y «Registro y edición» como datos distintos. Al abrir una noticia para editar, una ficha de solo lectura muestra quién la creó y quién la actualizó por última vez, junto a las fechas del CMS en hora de Guatemala. Estos valores no se envían como campos editables ni aparecen en la vista previa editorial. No se trata de un historial completo de cambios.

```mermaid
flowchart LR
  lectura["Listado o detalle privado COM03"] --> bff["BFF conserva actividadEditorial"]
  bff --> mapa["Adaptar responsables y fechas"]
  mapa --> tabla["Columna Registro y edición"]
  mapa --> ficha["Ficha de responsables al editar"]
```

Si falta responsable histórico, mostrar «Sin registro»; con ID conocido y nombre no disponible, «Usuario #ID». No asignar el nombre del autor editorial como sustituto. Objetos indirectos: `ADMEMETRANOTIFICACIONES.TB_NOTICIA` y `ADMAUTEMETRA.TB_USUARIOS` mediante api-tickets/api-portal; el Panel no consulta Oracle. Implementación: [src/components/organisms/NewsActivity/NewsActivity.tsx](https://github.com/EMETRA/Sistema-tickets/blob/55827f0694bf6f736264c3c5d41622b7cc59a88a/src/components/client/organisms/NewsActivity/NewsActivity.tsx), [src/components/organisms/NewsTablePanel/NewsTablePanel.tsx](https://github.com/EMETRA/Sistema-tickets/blob/55827f0694bf6f736264c3c5d41622b7cc59a88a/src/components/client/organisms/NewsTablePanel/NewsTablePanel.tsx), [src/features/comunicacion/pantallas/COM03/VistaFormularioNoticias/VistaFormularioNoticias.tsx](https://github.com/EMETRA/Sistema-tickets/blob/55827f0694bf6f736264c3c5d41622b7cc59a88a/src/views/COM03/NewsFormView/NewsFormView.tsx).

**Excepciones y alternativas**

- Prueba jurídica debe mantener destinatario institucional de prueba configurado.
- Error de carga no habilita publicar contenido incompleto.
- Envío SMTP y entrega son estados distintos.

**Objetos y persistencia**

Indirecto: CMS api-portal y registro de notificaciones de api-tickets; no escribe directamente en tablas editoriales.

Referencias de implementación relacionadas (incluye dependencias compartidas; el propietario dinámico se resuelve según el manual):

| Objeto citado | Archivo |
| --- | --- |
| `TB_CATEGORIA` | [src/features/comunicacion/pantallas/COM03/VistaFormularioNoticias/VistaFormularioNoticias.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/NewsFormView/NewsFormView.tsx) |
| `TB_NOTICIA` | [src/features/comunicacion/pantallas/COM03/constantes.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/constants.ts) |
| `TB_RECURSO` | [src/features/comunicacion/pantallas/COM03/hooks/useFormularioNoticias.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/hooks/useNewsForm.ts) |

**Archivos involucrados**

- [src/app/api/COM03/autores/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/autores/route.ts)
- [src/app/api/COM03/categorias/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/categorias/route.ts)
- [src/app/api/COM03/etiquetas/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/etiquetas/route.ts)
- [src/app/api/COM03/media/[...path]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/media/%5B...path%5D/route.ts)
- [src/app/api/COM03/noticia/[id]/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/noticia/%5Bid%5D/route.ts)
- [src/app/api/COM03/noticias/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/noticias/route.ts)
- [src/app/api/COM03/notificaciones/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/notificaciones/route.ts)
- [src/app/api/COM03/permisos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/permisos/route.ts)
- [src/app/api/COM03/recursos/externos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/recursos/externos/route.ts)
- [src/app/api/COM03/recursos/route.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/app/api/COM03/recursos/route.ts)
- [src/features/comunicacion/pantallas/COM03/COM03.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/COM03.module.scss)
- [src/features/comunicacion/pantallas/COM03/COM03.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/COM03.tsx)
- [src/features/comunicacion/pantallas/COM03/VistaFormularioNoticias/VistaFormularioNoticias.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/NewsFormView/NewsFormView.module.scss)
- [src/features/comunicacion/pantallas/COM03/VistaFormularioNoticias/VistaFormularioNoticias.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/NewsFormView/NewsFormView.tsx)
- [src/features/comunicacion/pantallas/COM03/VistaFormularioNoticias/textosFlujo.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/NewsFormView/flowTexts.ts)
- [src/features/comunicacion/pantallas/COM03/VistaListaNoticias/VistaListaNoticias.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/NewsListView/NewsListView.module.scss)
- [src/features/comunicacion/pantallas/COM03/VistaListaNoticias/VistaListaNoticias.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/NewsListView/NewsListView.tsx)
- [src/features/comunicacion/pantallas/COM03/constantes.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/constants.ts)
- [src/features/comunicacion/pantallas/COM03/hooks/useFormularioNoticias.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/hooks/useNewsForm.ts)
- [src/features/comunicacion/pantallas/COM03/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/index.tsx)
- [src/features/comunicacion/pantallas/COM03/esquemas/formularioNoticias.esquema.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/schemas/newsForm.schema.ts)
- [src/features/comunicacion/pantallas/COM03/tipos.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/types.tsx)
- [src/features/comunicacion/pantallas/COM03/utilidades/construirCargaGuardarNoticia.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/utils/buildGuardarNoticiaPayload.ts)
- [src/features/comunicacion/pantallas/COM03/utilidades/claveIdempotente.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/utils/claveIdempotente.ts)
- [src/features/comunicacion/pantallas/COM03/utilidades/permisos.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/utils/permisos.ts)
- [src/features/comunicacion/pantallas/COM03/utilidades/prepararCargaGuardarNoticia.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/COM03/utils/prepareGuardarNoticiaPayload.ts)
- [src/features/notificaciones/pantallas/MOD10/MOD10.module.scss](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD10/MOD10.module.scss)
- [src/features/notificaciones/pantallas/MOD10/MOD10.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD10/MOD10.tsx)
- [src/features/notificaciones/pantallas/MOD10/index.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD10/index.tsx)
- [src/features/notificaciones/pantallas/MOD10/types.tsx](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/views/MOD10/types.tsx)

## Reglas vigentes de Noticias

- Permisos de la sesión: `VIVI_NOTICIAS_LEER`, `VIVI_NOTICIAS_EDITAR` y, para publicar, `VIVI_NOTICIAS_PUBLICAR`.
- Los archivos nuevos se confirman antes de guardar la noticia; si una subida falla no se presenta un
  guardado parcial como éxito. Un reintento conserva los IDs confirmados y la clave idempotente.
- Imágenes JPG, PNG o GIF; hasta 20 MB por noticia (lo valida el API).
- El BFF registra `PANEL_NOTICIAS_ERROR` con referencia y códigos, sin tokens, fotos ni rutas de almacenamiento.

## Notificar documento jurídico

- Jurídico / Notificar documento: obtiene los destinos del API, muestra el destinatario efectivo y conserva datos/PDF ante fallo. Admite una prueba exclusiva a la cuenta configurada en `NOTIF_CORREO_TEST_RECIPIENT` y la doble confirmación con Upload.

## Registro y edición de noticias

Noticias mantiene separados el autor editorial y los responsables del registro. El BFF conserva `actividadEditorial` procedente de api-tickets; [src/features/comunicacion/servicios/cms/mapeadores.ts](https://github.com/EMETRA/Sistema-tickets/blob/55827f0694bf6f736264c3c5d41622b7cc59a88a/src/api/cms/mappers.ts) lo adapta al listado y al detalle. [src/components/organisms/NewsActivity/NewsActivity.tsx](https://github.com/EMETRA/Sistema-tickets/blob/55827f0694bf6f736264c3c5d41622b7cc59a88a/src/components/client/organisms/NewsActivity/NewsActivity.tsx) presenta creador, último actualizador y sus fechas en `America/Guatemala`: columna «Registro y edición» y ficha de solo lectura al editar. La fecha de publicación sigue siendo otro dato. La vista previa pública y los comandos de guardado no incorporan este bloque administrativo.

Ante metadatos históricos ausentes se muestra «Sin registro»; si solo existe el ID, «Usuario #ID». No se deduce el responsable a partir del autor editorial. Compatible con un API anterior mediante los campos `creado_por`, `actualizado_por`, `creado` y `actualizado`, sin inventar nombres. Publicar primero el cambio de api-tickets para disponer de identidades resueltas. No requiere SQL ni nuevas variables. Pruebas: [test/integracion/news-activity.test.cjs](https://github.com/EMETRA/Sistema-tickets/blob/55827f0694bf6f736264c3c5d41622b7cc59a88a/test/integracion/news-activity.test.cjs) y [test/integracion/cms-bff-browser.cjs](https://github.com/EMETRA/Sistema-tickets/blob/55827f0694bf6f736264c3c5d41622b7cc59a88a/test/integracion/cms-bff-browser.cjs).

## Ubicación de noticias

El editor de noticias incorpora una referencia opcional y latitud/longitud pareadas. Primero ejecutar la migración `api-portal/sql/noticias/05_ubicacion_noticias.sql`, actualizar api-portal y api-tickets; después desplegar este frontend. No editar ubicación contra una versión anterior de esas APIs.

JUZ01 permite buscar desde seis caracteres del código y seleccionar entre coincidencias con placa antes de consultar el detalle. Se mantiene la comprobación de acceso al abrir el formulario y los permisos del servidor; nunca se elige un caso automáticamente por similitud.

Pruebas: tipos, integración, compilación y navegador con backends controlados para el CMS y el flujo judicial. La guía de aceptación en dispositivos/Oracle está en `api-vivi_v2/docs/CAMBIOS_GERENCIA_20261110.md`.
