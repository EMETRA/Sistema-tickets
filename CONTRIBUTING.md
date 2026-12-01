# Guía para desarrollar en el Panel

Lo mínimo para clonar, entender dónde va cada cosa y entregar un cambio sin romper nada.
El detalle de cada tema está en [`docs/`](docs/README.md).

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
| `pnpm laboratorio:simulado` | Panel + API simulado en Node (sin Docker) | Revisar pantallas rápido; es el que usan e2e y CI ([guía](docs/01-inicio/laboratorio.md)) |

Para trabajar contra un API de un servidor copia `.env.example` → `.env` (un solo archivo, cuatro
variables), llena los `<…>` y ejecuta `pnpm dev` (`pnpm entorno:check` lo revisa sin mostrar valores).

## 2. Dónde va cada cosa

| Necesito… | Carpeta | Ejemplo |
| --- | --- | --- |
| Una página o URL | `src/app/(dashboard)/<ruta>/page.tsx` (delgada: solo compone) | `app/(dashboard)/mis-tickets` |
| La pantalla de esa página | `src/features/<área>/pantallas` | `features/auditoria/pantallas/EspacioAuditoria.tsx` |
| Componentes con datos y reglas de un área (tickets, RRHH, red…) | `src/features/<área>/componentes` | `features/tickets/componentes/DetalleTicket` |
| Hooks y contratos GraphQL de un área | `src/features/<área>/{hooks,servicios}` | `features/rrhh/servicios/graphql/MOD05` |
| Una pieza visual reutilizable, sin datos | `src/components/{atoms,molecules,organisms,templates}` | `atoms/Esqueleto`, `molecules/AvisoEstado` |
| Leer o escribir en el API de plataforma | `src/compartido/plataforma` (`useConsultaPlataforma`, `fn_consultarPlataforma`) | `compartido/plataforma/consulta.tsx` |
| Algo que usan varias áreas (cliente GraphQL, sesión, estado) | `src/compartido/<tema>` | `compartido/api/graphql/cliente.ts` |
| Una ruta del servidor (BFF) | `src/app/api/<ruta>/route.ts` | `app/api/platform/[...path]` |
| Rutas protegidas, menú y permisos por rol | `src/compartido/configuracion` | `compartido/configuracion/accesoRuta.ts` |
| Colores, medidas, tema | `src/compartido/tema/tokens.json` → `pnpm tokens` | `var(--tickets-text)` |
| Funciones pequeñas sin React | `src/compartido/utilidades` | `compartido/utilidades/textoHtml.ts` |

Regla de capas (la valida ESLint): el sistema de diseño **no** importa `@/features/*`. Si una pieza
visual necesita datos, los recibe por props ([más](docs/02-arquitectura/estructura.md)).

## 3. Piezas que ya existen (no las dupliques)

| Situación | Usa | Evita |
| --- | --- | --- |
| Contenido cargando | `<Esqueleto variant="table\|cards\|list\|detail\|lines\|block" label="Cargando …" />` | `<p>Cargando…</p>` |
| Error, vacío, sin acceso | `<AvisoEstado tone="error" title="…" actions={<Boton>Reintentar</Boton>} />` | avisos propios |
| Confirmar o informar en un diálogo | `<ContenidoModal onConfirm={…} />` (sin `onConfirm` solo informa) | modales nuevos |
| Cambio administrativo con doble confirmación | `ConfirmacionAdministrativa` (lo dispara el cliente del API) | confirmaciones manuales |
| Bloquear la pantalla mientras se guarda | `ModalCargando` | spinners sueltos |
| Deshacer una acción por unos segundos | `AlertaEnLinea` | |
| Leer datos | `useConsultaPlataforma(path)` ([consultas](docs/02-arquitectura/consultas.md)) | `useEffect` + `fetch` |
| Formularios | react-hook-form + zod con `fn_crearEsquemaTexto()` de `compartido/plataforma/formularios.ts` ([formularios](docs/02-arquitectura/formularios.md)) | validación a mano |
| Botón ocupado | `<Boton state="loading">` con texto «Guardando…» | |

Antes de crear un componente, busca en Storybook (`pnpm storybook`) o en `src/components`.
Un componente baja a `src/features/<área>` solo si tiene datos o reglas de esa área; lo visual y genérico queda en `src/components` aunque hoy lo use una sola área.

## 4. Rutas del servidor (`src/app/api`)

- Reenvían el `Authorization` del navegador; el API decide permisos. No guardes secretos en el cliente.
- En errores devuelve `fn_responderFalloModulo(error, "<operación>")`: mensaje genérico, 401/403 correctos y una
  referencia para soporte. **Nunca** devuelvas `error.message` (puede traer la dirección interna o SQL).
- Valida parámetros con listas permitidas (ver `api/platform/[...path]` o `api/JUZ01/[...path]`).
- Respuestas con datos de usuario: `Cache-Control: private, no-store`.

## 5. Convenciones

- Todo en español: textos de interfaz (cortos y concretos: «Completa «Nombre».»), nombres de código,
  archivos y comentarios. Se conservan los nombres que impone el marco o un contrato (ver abajo).
- Nombres (ESLint `@typescript-eslint/naming-convention` los valida):

  | Qué | Regla | Ejemplo |
  | --- | --- | --- |
  | Variables (`const`/`let`) | `v_` + camelCase | `v_tickets`, `v_idUsuario` |
  | Booleanos | `v_es…`, `v_esta…`, `v_tiene…`, `v_puede…` | `v_estaCargando`, `v_tieneAcceso` |
  | Funciones | `fn_` + verbo | `fn_obtenerTickets`, `fn_esRutaInterna` |
  | Manejadores de eventos | `fn_manejar…` | `fn_manejarEnvio` |
  | Setters de `useState` | `fn_asignar` + estado | `[v_estaAbierto, fn_asignarEstaAbierto]` |
  | Constantes de módulo | MAYÚSCULAS_CON_GUION, sin `v_` | `LIMITE_TIEMPO_GRAPHQL_MS` |
  | Componentes | PascalCase, sin prefijo | `DetalleTicket`, `Boton` |
  | Hooks | `use` + PascalCase | `useConsultaPlataforma` |
  | Tipos, interfaces y clases | PascalCase | `PropsBoton`, `ErrorPlataforma` |
  | Archivos | componentes `PascalCase.tsx`; el resto `camelCase.ts` | `DetalleTicket.tsx`, `consulta.tsx` |
  | Carpetas | en minúsculas, salvo la carpeta de un componente | `features/tickets/componentes/DetalleTicket` |

  Scripts (`scripts/`): la misma convención dentro del código. Los archivos son comandos y van en
  español con guiones (`verificar-entorno.cjs`), porque `package.json`, CI, los servidores y el laboratorio
  de api-tickets los llaman por su ruta. En CommonJS, los módulos de `require` conservan su nombre (`fs`,
  `path`) y `module.exports` conserva el nombre externo (`{ start: fn_iniciar }`). En Python se agrega el
  prefijo y se mantiene snake_case: `fn_validar_montajes`, `v_resultado`.

  Sin cambio: nombres del marco (`page.tsx`, `layout.tsx`, `route.ts`, `GET`/`POST`, `metadata`,
  `proxy`), props y atributos (`children`, `className`, `onClick`, `variant`), campos de GraphQL/REST,
  variables de entorno, carpetas de Atomic Design (`atoms`…`templates`) y códigos de módulo (`MOD04`, `JUZ01`).
- Estilos en `Componente.module.scss` con tokens (`var(--tickets-…)`), nunca colores escritos a mano:
  `pnpm tokens:check` falla si un archivo suma colores.
- Cada componente del sistema de diseño en su carpeta: `X.tsx`, `X.module.scss`, `tipos.tsx`,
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

Índice en [docs/README.md](docs/README.md): `01-inicio` (laboratorio), `02-arquitectura`, `03-modulos`
(casos de uso por área), `04-operacion` y `05-decisiones`. Al cambiar un comportamiento, actualiza su caso
de uso en el mismo PR; no se agregan notas con fecha.
