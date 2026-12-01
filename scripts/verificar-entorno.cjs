#!/usr/bin/env node
/**
 * Revisa el .env del Panel antes de desplegar (pnpm entorno:check).
 * No imprime valores (pueden ser secretos), solo nombres de variables y problemas.
 * Un .env.tickets de despliegues anteriores se sigue leyendo, con aviso para unirlo a .env.
 */
const fs = require("node:fs");
const path = require("node:path");

const fn_leer = (nombre) => {
    const v_ruta = path.join(process.cwd(), nombre);
    if (!fs.existsSync(v_ruta)) return null;
    const v_datos = {};
    for (const v_linea of fs.readFileSync(v_ruta, "utf8").split(/\r?\n/)) {
        const v_m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(v_linea);
        if (v_m) v_datos[v_m[1]] = v_m[2].trim().replace(/^(['"])(.*)\1$/, "$2");
    }
    return v_datos;
};

const ENTORNO = fn_leer(".env"),
    ANTERIOR = fn_leer(".env.tickets");
const ERRORES = [],
    AVISOS = [];
if (!ENTORNO && !ANTERIOR) ERRORES.push("Falta .env (copiar .env.example).");
if (ANTERIOR) AVISOS.push(".env.tickets sigue funcionando, pero ya no hace falta: pasa sus variables a .env y bórralo.");
const TODO = { ...(ENTORNO || {}), ...(ANTERIOR || {}) };

const PLANTILLA = Object.keys(TODO).filter((k) => /<[^>]+>/.test(TODO[k]));
if (PLANTILLA.length) ERRORES.push(`Valores de plantilla sin reemplazar en ${PLANTILLA.join(", ")}.`);

const fn_obtenerUrl = (clave, opcional = false) => {
    const v_valor = TODO[clave];
    if (!v_valor) return opcional || ERRORES.push(`Falta ${clave}.`);
    try {
        const v_u = new URL(v_valor);
        if (!["http:", "https:"].includes(v_u.protocol) || v_u.username || v_u.password)
            ERRORES.push(`${clave} debe ser una URL http(s) sin usuario ni contraseña.`);
    } catch {
        ERRORES.push(`${clave} no es una URL válida.`);
    }
};
if (!TODO.GRAPHQL_ENDPOINT && TODO.QA_GRAPHQL_ENDPOINT)
    // El perfil qa de Compose aún la toma como respaldo: funciona, pero conviene renombrarla.
    fn_obtenerUrl("QA_GRAPHQL_ENDPOINT");
else if (!TODO.GRAPHQL_ENDPOINT && TODO.TICKETS_API_URL)
    ERRORES.push("TICKETS_API_URL ya no se lee: usa GRAPHQL_ENDPOINT con la URL completa (…/graphql).");
else fn_obtenerUrl("GRAPHQL_ENDPOINT");
fn_obtenerUrl("AUTH_RECOVERY_BASE_URL", true);
if (!TODO.AUTH_RECOVERY_BASE_URL)
    AVISOS.push("Sin AUTH_RECOVERY_BASE_URL: la recuperación de contraseña aparecerá como no disponible.");

if (!["true", "false"].includes(TODO.TICKETS_PLATFORM_ENABLED))
    ERRORES.push("TICKETS_PLATFORM_ENABLED debe ser true o false (igual que en api-tickets).");
else if (TODO.TICKETS_PLATFORM_ENABLED === "false")
    AVISOS.push("TICKETS_PLATFORM_ENABLED=false: los módulos que verifican acceso quedarán bloqueados.");

const TOKEN = TODO.TICKETS_PANEL_ERROR_TOKEN;
if (!TOKEN) AVISOS.push("Sin TICKETS_PANEL_ERROR_TOKEN: los errores del Panel no se envían a api-tickets.");
else if (!/^\S{32,200}$/.test(TOKEN))
    ERRORES.push("TICKETS_PANEL_ERROR_TOKEN debe tener entre 32 y 200 caracteres sin espacios.");

// Docker Compose solo lee sus variables del archivo .env (no de .env.tickets).
const COMPOSE = ENTORNO || {};
if (!COMPOSE.COMPOSE_PROJECT_NAME)
    AVISOS.push(
        "Sin COMPOSE_PROJECT_NAME en .env: Compose usará el nombre de la carpeta (ver docs/04-operacion/despliegue.md).",
    );
if (!COMPOSE.COMPOSE_PROFILES)
    AVISOS.push("Sin COMPOSE_PROFILES en .env: `docker compose up` no levantará ningún servicio (produccion o qa).");
else if (!["produccion", "qa"].includes(COMPOSE.COMPOSE_PROFILES))
    ERRORES.push("COMPOSE_PROFILES debe ser produccion o qa.");

// Variables retiradas: ahora son constantes del código o se deducen solas.
const RETIRADAS = {
    TICKETS_API_URL: "usa GRAPHQL_ENDPOINT",
    QA_GRAPHQL_ENDPOINT: "renómbrala GRAPHQL_ENDPOINT",
    GRAPHQL_PROXY_TIMEOUT_MS: "fijo en 60 s",
    NEXT_PUBLIC_GRAPHQL_TIMEOUT_MS: "fijo en 30 s",
    NEXT_PUBLIC_FETCH_TIMEOUT_MS: "no se usaba",
    NEXT_PUBLIC_GRAPHQL_DEBUG: "no se usaba",
    NEXT_PUBLIC_ENV: "se usa NODE_ENV",
    NEXT_PUBLIC_AUTH_COOKIE_SECURE: "la cookie es «Secure» automáticamente en HTTPS",
    NEXT_PUBLIC_TURNSTILE_EMBED_URL: "constante en el código",
    NEXT_PUBLIC_TURNSTILE_EMBED_ORIGIN: "se deduce de la URL",
    NEXT_PUBLIC_TICKETS_API_URL: "usa GRAPHQL_ENDPOINT",
    NEXT_PUBLIC_GRAPHQL_ENDPOINT: "usa GRAPHQL_ENDPOINT",
    NEXT_PUBLIC_AUTH_API_URL: "no se usaba",
    NEXT_PUBLIC_AUTH_LOGIN_PATH: "no se usaba",
    VIVI_API_URL: "no se usaba",
    STORYBOOK_PORT: "no se usaba",
};
const SOBRAN = Object.keys(RETIRADAS).filter((k) => k in TODO);
if (SOBRAN.length) AVISOS.push("Puedes borrar: " + SOBRAN.map((k) => `${k} (${RETIRADAS[k]})`).join(", ") + ".");

for (const v_a of AVISOS) console.log("AVISO  " + v_a);
for (const v_e of ERRORES) console.log("ERROR  " + v_e);
console.log(ERRORES.length ? `\n${ERRORES.length} error(es): corrige antes de desplegar.` : "\n✓ Entorno del Panel listo.");
process.exit(ERRORES.length ? 1 : 0);
