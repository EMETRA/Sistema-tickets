# Guía para desarrollar en el Panel

Lo mínimo para clonar, entender dónde va cada cosa y entregar un cambio sin romper nada.
El detalle de cada tema está en [`docs/arquitectura`](docs/arquitectura/README.md).

## 1. Primer día

```bash
nvm use               # Node 20 (.nvmrc), igual que Docker y CI
corepack enable       # pnpm 8.15.0 (packageManager)
pnpm install
```

Dos laboratorios, ambos sin VPN ni `.env` y con datos ficticios:

| Comando | Qué levanta | Para qué |
| --- | --- | --- |
| `pnpm laboratorio` | Panel + api-tickets + api-autenticacion reales + **Oracle local** con la estructura real (Docker) | Trabajar en serio sin red de la oficina. Necesita los repos de los APIs al lado ([guía](https://github.com/EMETRA/api-tickets/blob/QA/laboratorio/oracle/README.md)) |
| `pnpm laboratorio:simulado` | Panel + API simulado en Node (sin Docker) | Revisar pantallas rápido; es el que usan e2e y CI ([guía](docs/redisenio/laboratorio-local.md)) |

Para trabajar contra un API de un servidor copia `.env.example` → `.env` (un solo archivo, cuatro
variables), llena los `<…>` y ejecuta `pnpm dev` (`pnpm entorno:check` lo revisa sin mostrar valores).

## 2. Dónde va cada cosa

| Necesito… | Carpeta | Ejemplo |
| --- | --- | --- |
| Una página o URL | `src/app/(dashboard)/<ruta>/page.tsx` (delgada: solo compone) | `app/(dashboard)/mis-tickets` |
| La pantalla de esa página | `src/features/<área>/pantallas` | `features/auditoria/pantallas/AuditWorkspace.tsx` |
| Componentes con datos y reglas de un área (tickets, RRHH, red…) | `src/features/<área>/componentes` | `features/tickets/componentes/TicketDetail` |
| Hooks y contratos GraphQL de un área | `src/features/<área>/{hooks,servicios}` | `features/rrhh/servicios/graphql/MOD05` |
| Una pieza visual reutilizable, sin datos | `src/components/{atoms,molecules,organisms,templates}` | `atoms/Skeleton`, `molecules/StateNotice` |
| Leer o escribir en el API de plataforma | `src/compartido/plataforma` (`usePlatformQuery`, `platformFetch`) | `compartido/plataforma/query.tsx` |
| Algo que usan varias áreas (cliente GraphQL, sesión, estado) | `src/compartido/<tema>` | `compartido/api/graphql/client.ts` |
| Una ruta del servidor (BFF) | `src/app/api/<ruta>/route.ts` | `app/api/platform/[...path]` |
| Rutas protegidas, menú y permisos por rol | `src/compartido/configuracion` | `compartido/configuracion/route-access.ts` |
| Colores, medidas, tema | `src/compartido/tema/tokens.json` → `pnpm tokens` | `var(--tickets-text)` |
| Funciones pequeñas sin React | `src/compartido/utilidades` | `compartido/utilidades/textHtml.ts` |

Regla de capas (la valida ESLint): el sistema de diseño **no** importa `@/features/*`. Si una pieza
visual necesita datos, los recibe por props ([más](src/features/README.md)).

## 3. Piezas que ya existen (no las dupliques)

| Situación | Usa | Evita |
| --- | --- | --- |
| Contenido cargando | `<Skeleton variant="table\|cards\|list\|detail\|lines\|block" label="Cargando …" />` | `<p>Cargando…</p>` |
| Error, vacío, sin acceso | `<StateNotice tone="error" title="…" actions={<Button>Reintentar</Button>} />` | avisos propios |
| Confirmar o informar en un diálogo | `<ModalContent onConfirm={…} />` (sin `onConfirm` solo informa) | modales nuevos |
| Cambio administrativo con doble confirmación | `AdministrativeConfirmation` (lo dispara el cliente del API) | confirmaciones manuales |
| Bloquear la pantalla mientras se guarda | `LoadingModal` | spinners sueltos |
| Deshacer una acción por unos segundos | `InlineAlert` | |
| Leer datos | `usePlatformQuery(path)` ([consultas](docs/arquitectura/consultas.md)) | `useEffect` + `fetch` |
| Formularios | react-hook-form + zod con `texto()` de `compartido/plataforma/forms.ts` ([formularios](docs/arquitectura/formularios.md)) | validación a mano |
| Botón ocupado | `<Button state="loading">` con texto «Guardando…» | |

Antes de crear un componente, busca en Storybook (`pnpm storybook`) o en `src/components`.
Un componente baja a `src/features/<área>` solo si tiene datos o reglas de esa área; lo visual y genérico queda en `src/components` aunque hoy lo use una sola área.

## 4. Rutas del servidor (`src/app/api`)

- Reenvían el `Authorization` del navegador; el API decide permisos. No guardes secretos en el cliente.
- En errores devuelve `falloModulo(error, "<operación>")`: mensaje genérico, 401/403 correctos y una
  referencia para soporte. **Nunca** devuelvas `error.message` (puede traer la dirección interna o SQL).
- Valida parámetros con listas permitidas (ver `api/platform/[...path]` o `api/JUZ01/[...path]`).
- Respuestas con datos de usuario: `Cache-Control: private, no-store`.

## 5. Convenciones

- Textos de interfaz en español, cortos y concretos («Completa «Nombre».»). Para nombres de
  variables y archivos sigue el idioma de la carpeta donde trabajas; comentarios en español.
- Estilos en `Componente.module.scss` con tokens (`var(--tickets-…)`), nunca colores escritos a mano:
  `pnpm tokens:check` falla si un archivo suma colores.
- Cada componente del sistema de diseño en su carpeta: `X.tsx`, `X.module.scss`, `types.tsx`,
  `index.tsx`, `X.stories.tsx`.
- Accesibilidad: etiquetas en los campos, `role="status"`/`alert` en avisos, foco visible. Las pruebas
  e2e pasan axe (WCAG 2.2 AA) en modo claro, oscuro y alto contraste.
- Borra lo que dejes sin uso en el mismo cambio (componente, estilo, ruta `/api`, documento GraphQL).

## 6. Antes de abrir un PR

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm tokens:check
pnpm test:integracion
pnpm e2e                                   # Playwright + axe sobre el laboratorio simulado
pnpm contrato                              # con API_TICKETS_DIR apuntando a api-tickets (rama QA para Dev)
```

CI corre lo mismo en cada PR a `Dev` y `main`. Trabaja en una rama desde `Dev`
(`feat/…`, `fix/…`, `chore/…`) y describe en el PR qué cambia para la persona usuaria.

## 7. Documentación

- `docs/arquitectura`: cómo está construido el Panel (vigente).
- `manual-técnico.md` y `casos-de uso.md`: comportamiento por módulo.
- `docs/*_2026MMDD.md` y `docs/redisenio`: notas de integraciones y del rediseño (historial).
