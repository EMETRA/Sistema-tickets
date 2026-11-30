#!/usr/bin/env node
/**
 * Revisa el .env del Panel antes de desplegar (pnpm entorno:check).
 * No imprime valores (pueden ser secretos), solo nombres de variables y problemas.
 * Un .env.tickets de despliegues anteriores se sigue leyendo, con aviso para unirlo a .env.
 */
const fs = require("node:fs");
const path = require("node:path");

const leer = (nombre) => {
    const ruta = path.join(process.cwd(), nombre);
    if (!fs.existsSync(ruta)) return null;
    const datos = {};
    for (const linea of fs.readFileSync(ruta, "utf8").split(/\r?\n/)) {
        const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(linea);
        if (m) datos[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, "$2");
    }
    return datos;
};

const env = leer(".env"),
    anterior = leer(".env.tickets");
const errores = [],
    avisos = [];
if (!env && !anterior) errores.push("Falta .env (copiar .env.example).");
if (anterior) avisos.push(".env.tickets sigue funcionando, pero ya no hace falta: pasa sus variables a .env y bórralo.");
const todo = { ...(env || {}), ...(anterior || {}) };

const plantilla = Object.keys(todo).filter((k) => /<[^>]+>/.test(todo[k]));
if (plantilla.length) errores.push(`Valores de plantilla sin reemplazar en ${plantilla.join(", ")}.`);

const url = (clave, opcional = false) => {
    const valor = todo[clave];
    if (!valor) return opcional || errores.push(`Falta ${clave}.`);
    try {
        const u = new URL(valor);
        if (!["http:", "https:"].includes(u.protocol) || u.username || u.password)
            errores.push(`${clave} debe ser una URL http(s) sin usuario ni contraseña.`);
    } catch {
        errores.push(`${clave} no es una URL válida.`);
    }
};
if (!todo.GRAPHQL_ENDPOINT && todo.QA_GRAPHQL_ENDPOINT)
    // El perfil qa de Compose aún la toma como respaldo: funciona, pero conviene renombrarla.
    url("QA_GRAPHQL_ENDPOINT");
else if (!todo.GRAPHQL_ENDPOINT && todo.TICKETS_API_URL)
    errores.push("TICKETS_API_URL ya no se lee: usa GRAPHQL_ENDPOINT con la URL completa (…/graphql).");
else url("GRAPHQL_ENDPOINT");
url("AUTH_RECOVERY_BASE_URL", true);
if (!todo.AUTH_RECOVERY_BASE_URL)
    avisos.push("Sin AUTH_RECOVERY_BASE_URL: la recuperación de contraseña aparecerá como no disponible.");

if (!["true", "false"].includes(todo.TICKETS_PLATFORM_ENABLED))
    errores.push("TICKETS_PLATFORM_ENABLED debe ser true o false (igual que en api-tickets).");
else if (todo.TICKETS_PLATFORM_ENABLED === "false")
    avisos.push("TICKETS_PLATFORM_ENABLED=false: los módulos que verifican acceso quedarán bloqueados.");

const token = todo.TICKETS_PANEL_ERROR_TOKEN;
if (!token) avisos.push("Sin TICKETS_PANEL_ERROR_TOKEN: los errores del Panel no se envían a api-tickets.");
else if (!/^\S{32,200}$/.test(token))
    errores.push("TICKETS_PANEL_ERROR_TOKEN debe tener entre 32 y 200 caracteres sin espacios.");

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
const sobran = Object.keys(RETIRADAS).filter((k) => k in todo);
if (sobran.length) avisos.push("Puedes borrar: " + sobran.map((k) => `${k} (${RETIRADAS[k]})`).join(", ") + ".");

for (const a of avisos) console.log("AVISO  " + a);
for (const e of errores) console.log("ERROR  " + e);
console.log(errores.length ? `\n${errores.length} error(es): corrige antes de desplegar.` : "\n✓ Entorno del Panel listo.");
process.exit(errores.length ? 1 : 0);
