# Sistema Tickets
Panel institucional de EMETRA: mesa de servicio (tickets), aplicaciones institucionales y herramientas de Informática y RRHH.

**¿Primera vez en el proyecto?** Empieza por [CONTRIBUTING.md](CONTRIBUTING.md): cómo levantarlo en
minutos con el laboratorio, dónde va cada cosa y qué revisar antes de un PR.

La documentación (arquitectura, módulos y casos de uso, operación y decisiones) está en
[docs/README.md](docs/README.md).

## Requisitos

### Produccion (Docker)
* Docker
* Docker Compose
* Node.js 20 y pnpm 8 (para instalar dependencias en el host antes del build)
* Inicializar `.env` a partir de `.env.example`

### Desarrollo local (sin Docker)
* Node.js 20 y pnpm 8
* Inicializar `.env` a partir de `.env.example`

## Produccion con Docker

Docker es solo para produccion. Las dependencias se instalan en el host y se copian a la imagen al construirla. El `typecheck` y el `build` se ejecutan en **`docker compose build`**: si fallan, la imagen no se crea.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm entorno:check
docker compose up -d --build
```

El `.env` indica el proyecto y el perfil (`COMPOSE_PROJECT_NAME`, `COMPOSE_PROFILES=produccion` o `qa`).
Guía completa, incluida la migración desde el actualizador `.py`: [docs/04-operacion/despliegue.md](docs/04-operacion/despliegue.md).

### Variables de entorno

Un solo archivo: copia `.env.example` como `.env`, reemplaza los valores `<…>` y ejecuta
`pnpm entorno:check` (no muestra valores).

| Variable | Obligatoria | Para qué |
| --- | --- | --- |
| `GRAPHQL_ENDPOINT` | Sí | GraphQL de api-tickets (dirección interna). |
| `TICKETS_PLATFORM_ENABLED` | Sí | `true`/`false`, igual que en api-tickets. |
| `AUTH_RECOVERY_BASE_URL` | No | Recuperación de contraseña (api-autenticacion). |
| `TICKETS_PANEL_ERROR_TOKEN` | No | Enviar los errores del Panel a api-tickets. |
| `APP_PORT` / `FRONT_PORT` | No | Puerto publicado (servicio normal / perfil qa). |

`.env` no entra en la imagen: Compose lo entrega al contenedor al arrancar, así que un cambio de
variables solo necesita `docker compose up -d`. Un `.env.tickets` de despliegues anteriores se sigue
leyendo; `pnpm entorno:check` indica qué pasar a `.env` y qué variables ya se pueden borrar.

### Actualizar un servidor ya desplegado

```bash
git pull --ff-only
pnpm install --frozen-lockfile
pnpm entorno:check
docker compose up -d --build
```

La primera vez en un servidor que usaba `actualizar-servicio-preservando.py`, sigue los pasos de
[despliegue.md](docs/04-operacion/despliegue.md#primera-vez-en-un-servidor-que-usaba-actualizar-servicio-preservandopy).

### Nombres y comandos frecuentes

| Qué | Producción | Perfil qa |
| --- | --- | --- |
| Contenedor | `sistema-tickets-web` | `panel-vivi-qa` |
| Servicio Compose | `sistema-tickets-web` | `panel` |
| Imagen | `sistema-tickets:prod` | `sistema-tickets:qa` |

```bash
docker logs -f --tail 200 sistema-tickets-web     # registros
docker exec -it sistema-tickets-web sh             # consola dentro del contenedor
docker compose restart sistema-tickets-web         # reiniciar sin reconstruir
```

Si cambias dependencias en `package.json`:

```bash
pnpm install
docker compose build
```

`docker compose up` solo inicia la aplicacion ya compilada.

El puerto se configura en `.env` con `APP_PORT` (por defecto `3000`).

## Desarrollo local

Sin Docker:

```bash
corepack enable
pnpm install
pnpm dev
```

Storybook:

```bash
pnpm storybook
```

## Observaciones

El contenedor usa `node:20-slim` (glibc). Instala `node_modules` en un entorno Linux equivalente al contenedor antes de `docker compose build`.
