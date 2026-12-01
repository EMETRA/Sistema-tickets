# Despliegue con Docker Compose

El Panel se despliega solo con Docker Compose. El `.env` de cada servidor dice qué levantar, así que los
comandos son los mismos en producción y en QA.

| Variable de `.env` | Producción | QA |
| --- | --- | --- |
| `COMPOSE_PROJECT_NAME` | el nombre actual del proyecto | el nombre actual del proyecto (antes `vivi-panel-front`) |
| `COMPOSE_PROFILES` | `produccion` | `qa` |
| Servicio y contenedor | `sistema-tickets-web` | `panel` → `panel-vivi-qa` |
| Puerto publicado | `APP_PORT` (3000) | `FRONT_PORT` (4011) |

`COMPOSE_PROJECT_NAME` debe ser el mismo de siempre: así Compose reutiliza el contenedor y el volumen
`tickets-incidencias` en lugar de crear unos nuevos y vacíos.

## Actualizar (lo de cada vez)

Desde la carpeta del Panel en el servidor:

```bash
git pull --ff-only
```

```bash
pnpm install --frozen-lockfile
```

```bash
pnpm entorno:check
```

```bash
docker compose up -d --build
```

Las dependencias se instalan en el servidor y se copian a la imagen; `typecheck` y `build` corren dentro de
`docker compose up --build`, así que si fallan la imagen no se crea y el contenedor anterior sigue
funcionando. Para cambiar solo variables del `.env`, basta `docker compose up -d` (sin `--build`).

Comprobar:

```bash
docker compose ps
```

```bash
docker compose logs -f --tail 200
```

Antes de actualizar, `docker compose config` muestra lo que Compose va a crear (servicio, puertos, redes y
volúmenes) sin tocar nada.

## Primera vez en un servidor que usaba `actualizar-servicio-preservando.py`

Una sola vez por servidor. Nada de esto detiene el contenedor actual hasta el último paso.

1. Lee de qué proyecto es el contenedor actual (usa su nombre real):

   ```bash
   docker inspect sistema-tickets-web --format '{{index .Config.Labels "com.docker.compose.project"}}'
   ```

2. Agrega a `.env` ese nombre y el perfil. En QA el perfil es `qa` y el contenedor `panel-vivi-qa`:

   ```bash
   printf 'COMPOSE_PROJECT_NAME=%s\nCOMPOSE_PROFILES=%s\n' NOMBRE_DEL_PASO_1 produccion >> .env
   ```

3. Si existe `.env.tickets`, pasa sus variables a `.env` y bórralo. `pnpm entorno:check` lista lo que
   falta y lo que ya se puede borrar. Haz antes una copia de los dos archivos.

4. Compara lo que Compose va a crear con lo que tiene el contenedor actual:

   ```bash
   docker compose config --services
   ```

   ```bash
   docker inspect sistema-tickets-web --format '{{json .Mounts}}'
   ```

   ```bash
   docker inspect sistema-tickets-web --format '{{json .NetworkSettings.Networks}}'
   ```

   ```bash
   docker compose config
   ```

   El servicio debe ser el esperado, los volúmenes de `docker compose config` los mismos del contenedor y las
   redes también. Si el contenedor tiene una red o un montaje que no aparece en Compose (por ejemplo, una red
   conectada a mano), agrégalo a `docker-compose.yml` antes de seguir; si no, se perdería al recrear.

5. Actualiza como siempre (`docker compose up -d --build`) y comprueba con `docker compose ps`.

### Si algo no coincide

- Si el paso 4 muestra diferencias, no recrees: corrige `.env` o `docker-compose.yml` y vuelve a comparar.
- Si ya recreaste y el Panel no responde, restaura el `.env` respaldado, vuelve al commit anterior
  (`git checkout <commit>`) y ejecuta `docker compose up -d --build`. No uses `down` ni borres volúmenes:
  `tickets-incidencias` conserva la cola de errores pendientes.

## Comandos frecuentes

| Qué | Comando |
| --- | --- |
| Estado | `docker compose ps` |
| Registros | `docker compose logs -f --tail 200` |
| Consola dentro del contenedor | `docker compose exec sistema-tickets-web sh` (QA: `panel`) |
| Reiniciar sin reconstruir | `docker compose restart` |
| Ver la configuración resultante | `docker compose config` |

La rama de integración del Panel es **Dev**; las APIs usan **QA**. Cuando un cambio involucra a las APIs,
actualiza primero api-tickets y api-autenticacion y después el Panel.
