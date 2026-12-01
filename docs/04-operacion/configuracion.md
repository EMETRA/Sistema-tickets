# Configuración y arranque

## Preparación y configuración

Usar Node compatible con Next16 y Dockerfile; pnpm8.15.0 con su lockfile.

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm typecheck
corepack pnpm build
```

Configurar el endpoint privado del servidor (`GRAPHQL_ENDPOINT`, en el único `.env`) consultando `src/compartido/api/config/entorno.ts` y los BFF. El navegador usa `/api/graphql` y `/api/platform`, no el hostname interno de Docker. Los prefijos de publicación como `/web` pertenecen al proxy desplegado y no se agregan indiscriminadamente a los paths internos. El Panel no usa variables `NEXT_PUBLIC_*`: toda la configuración se lee en el servidor al arrancar, así que cambiar el `.env` no requiere reconstruir la imagen.

Para desarrollo con datos ficticios revisar `pnpm laboratorio:simulado`; el laboratorio no prueba Oracle ni sustituye permisos reales. La captura persistente de incidencias requiere su directorio/configuración de servidor y la integración autorizada con api-tickets. No incluir su clave en el cliente.

Scripts de `package.json` (no es una secuencia: los de semillas, migración, publicación y envío tienen efectos):

| Script | Comando |
| --- | --- |
| `laboratorio` | `node scripts/oracle-lab/iniciar.cjs` |
| `laboratorio:simulado` | `node scripts/laboratorio/iniciar.cjs` |
| `dev` | `next dev` |
| `build` | `next build` |
| `start` | `next start` |
| `typecheck` | `tsc --noEmit -p tsconfig.typecheck.json` |
| `lint` | `eslint .` |
| `storybook` | `storybook dev` |
| `build-storybook` | `storybook build` |
| `test:integracion` | `node --test test/integracion/*.test.cjs` |
| `test:navegador` | `node scripts/pruebas-navegador.cjs` |
| `format` | `prettier --write .` |
| `format:check` | `prettier --check .` |
| `tokens` | `node scripts/tokens/generar.cjs` |
| `tokens:check` | `node scripts/tokens/generar.cjs --check && node scripts/tokens/colores.cjs --check` |
| `entorno:check` | `node scripts/verificar-entorno.cjs` |
| `e2e` | `playwright test` |
| `e2e:instalar` | `playwright install --with-deps chromium` |
| `contrato` | `node scripts/sincronizar-definiciones.cjs ${API_TICKETS_DIR:-../../apis/api-tickets} --check && node scripts/contrato-api.cjs ${API_TICKETS_DIR:-../../apis/api-tickets} && node scripts/contrato-graphql.cjs ${API_TICKETS_DIR:-../../apis/api-tickets}` |

## Activar el espacio de trabajo (plataforma)

La ampliación se activa después de aplicar los SQL y configurar los tres servicios. La guía completa, DDL, grants, datos iniciales, verificación y emisores están en [api-tickets, `docs/plataforma`](https://github.com/EMETRA/api-tickets/tree/QA/docs/plataforma). **No ejecutar tablas nuevas en usuarios personales.** El propietario de Informática confirmado por el DBA es ADMEMETRAIT; los accesos nuevos van en ADMEMETRAIDENTIDAD y la auditoría en ADMEMETRAAUDITORIA. Auth y tickets existentes continúan en sus propietarios actuales.

En el servidor Next, `TICKETS_PLATFORM_ENABLED=true` habilita el espacio y el catálogo autorizado del API. Mantener GRAPHQL_ENDPOINT y los montajes del despliegue. El navegador utiliza el BFF de origen fijo `/api/platform`; no recibe claves de observadores, Oracle ni SMTP. Los tres servicios deben usar el mismo modo antes de reanudar escrituras. Las sesiones abiertas deben recargar la nueva versión del Panel.

El repositorio incluye `scripts/actualizar-servicio-preservando.py` para el servidor del Front. Primero ejecutar con `CONTENEDOR_REAL --comprobar`, desde la carpeta Compose desplegada; luego sin ese argumento. Detecta overlays, verifica los montajes y conserva redes. No hace `down` ni borra volúmenes.

<a id="variables"></a>

## Índice de configuración

El índice se obtiene de las lecturas explícitas de configuración del código de referencia; no contiene valores privados. Algunas variables son opcionales o solo se usan en herramientas. Para precedencia, tipo y valor predeterminado, seguir el archivo. Las configuraciones cargadas mediante objetos, JSON o archivos requieren consultar también los adaptadores citados.

El Panel usa un solo `.env` (plantilla `.env.example`, comprobación `pnpm entorno:check`). Tiempos de espera, Turnstile y cookie «Secure» son constantes del código desde noviembre de 2026.

| Variable | Función / tratamiento | Fuente |
| --- | --- | --- |
| `AUTH_RECOVERY_BASE_URL` | Destino, escucha u origen permitido de una integración. | [src/compartido/autenticacion/recuperacion.server.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/auth/recovery.server.ts) |
| `GRAPHQL_ENDPOINT` | Destino, escucha u origen permitido de una integración. | [src/compartido/api/config/entorno.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/api/config/env.ts) |
| `NEXT_RUNTIME` | Parámetro de comportamiento; el tipo, valor predeterminado y validación están en el archivo citado. | [src/instrumentation.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/instrumentation.ts) |
| `NODE_ENV` | Parámetro de comportamiento; el tipo, valor predeterminado y validación están en el archivo citado. | [src/compartido/api/graphql/errores.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/api/graphql/errors.ts) |
| `TICKETS_ERROR_QUEUE_DIR` | Ruta de almacenamiento, montaje o archivo de configuración. | [src/compartido/observabilidad/incidentesServidor.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/observability/server-incidents.ts) |
| `TICKETS_LOCAL_LAB` | Parámetro de comportamiento; el tipo, valor predeterminado y validación están en el archivo citado. | [next.config.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/next.config.ts) |
| `TICKETS_PANEL_ERROR_TOKEN` | Credencial, material privado o referencia de autenticación; revisar el uso en origen. | [src/compartido/observabilidad/incidentesServidor.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/observability/server-incidents.ts) |
| `TICKETS_PLATFORM_ENABLED` | Parámetro de comportamiento; el tipo, valor predeterminado y validación están en el archivo citado. | [src/compartido/api/graphql/aplicaciones/obtenerCatalogoApps.ts](https://github.com/EMETRA/Sistema-tickets/blob/926fe45d27922c595c63e8f79e1e82b1594470eb/src/api/graphql/home/getAppsCatalog.ts) |
