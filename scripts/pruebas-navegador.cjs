#!/usr/bin/env node
/**
 * Pruebas de navegador por flujo (`test/integracion/*-browser.cjs`).
 *
 * Cada script levanta Next compilado (`pnpm build` antes) con un API simulado propio y recorre un
 * flujo completo con Playwright. Complementan `e2e/` (accesibilidad y experiencia sobre el
 * laboratorio) con escenarios de negocio que necesitan respuestas controladas del API.
 *
 *   pnpm test:navegador                 → todas
 *   pnpm test:navegador cct juzgado     → solo las que contienen esos nombres
 */
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.resolve(__dirname, "..");
const DIR = path.join(RAIZ, "test/integracion");
const FILTROS = process.argv.slice(2);
const SCRIPTS = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith("-browser.cjs"))
    .filter((f) => !FILTROS.length || FILTROS.some((x) => f.includes(x)))
    .sort();

if (!fs.existsSync(path.join(RAIZ, ".next/BUILD_ID"))) {
    console.error("Falta el build de producción: ejecuta `pnpm build` antes de las pruebas de navegador.");
    process.exit(1);
}

const LIMITE = Number(process.env.TICKETS_BROWSER_TIMEOUT || 300) * 1000;

// Requisitos externos: el API compilado (código que algunas pruebas cargan) y el laboratorio en marcha.
const API_DIR = process.env.TICKETS_API_SOURCE || process.env.API_TICKETS_DIR || path.resolve(RAIZ, "../../apis/api-tickets");
const API_COMPILADO = fs.existsSync(path.join(API_DIR, "dist/platform"));
const LAB_URL = process.env.TICKETS_LAB_TEST_URL || "http://127.0.0.1:3030";
async function fn_estaLaboratorioActivo() {
    try {
        return (await fetch(LAB_URL + "/__laboratorio", { signal: AbortSignal.timeout(3000) })).status < 500;
    } catch {
        return false;
    }
}
function fn_exigirRequisito(file, lab) {
    const v_fuente = fs.readFileSync(path.join(DIR, file), "utf8");
    if (/API_TICKETS_DIR|TICKETS_API_SOURCE/.test(v_fuente) && !API_COMPILADO)
        return `necesita el API compilado en ${API_DIR} (API_TICKETS_DIR)`;
    if (file === "laboratorio-browser.cjs" && !lab) return `necesita el laboratorio en ${LAB_URL} (pnpm laboratorio:simulado)`;
    return "";
}

function fn_correr(file) {
    return new Promise((resolve) => {
        const v_inicio = Date.now();
        const v_salida = [];
        const v_hijo = spawn(process.execPath, [path.join(DIR, file)], {
            cwd: RAIZ,
            env: { ...process.env, FORCE_COLOR: "0" },
            detached: true,
        });
        const fn_guardar = (b) => v_salida.push(String(b));
        v_hijo.stdout.on("data", fn_guardar);
        v_hijo.stderr.on("data", fn_guardar);
        const v_reloj = setTimeout(() => {
            v_salida.push(`\nSe superó el límite de ${LIMITE / 1000} s.`);
            try {
                process.kill(-v_hijo.pid, "SIGKILL");
            } catch {
                v_hijo.kill("SIGKILL");
            }
        }, LIMITE);
        v_hijo.on("exit", (code) => {
            clearTimeout(v_reloj);
            resolve({ file, ok: code === 0, segundos: Math.round((Date.now() - v_inicio) / 1000), salida: v_salida.join("") });
        });
    });
}

(async () => {
    const v_resultados = [];
    const v_esLab = await fn_estaLaboratorioActivo();
    const v_omitidas = [];
    for (const v_archivo of SCRIPTS) {
        const v_falta = fn_exigirRequisito(v_archivo, v_esLab);
        if (v_falta) {
            v_omitidas.push(v_archivo);
            console.log(`- ${v_archivo} omitida: ${v_falta}`);
            continue;
        }
        const v_r = await fn_correr(v_archivo);
        v_resultados.push(v_r);
        console.log(`${v_r.ok ? "✓" : "✗"} ${v_archivo} (${v_r.segundos} s)`);
        if (!v_r.ok) console.log(v_r.salida.trim().split("\n").slice(-25).map((l) => "    " + l).join("\n"));
    }
    const v_fallidas = v_resultados.filter((r) => !r.ok);
    console.log(`\n${v_resultados.length - v_fallidas.length} de ${v_resultados.length} pruebas de navegador pasaron.`);
    if (v_omitidas.length) console.log(`${v_omitidas.length} omitidas por requisitos externos.`);
    // En CI, TICKETS_BROWSER_ESTRICTO=1 convierte las omisiones en error.
    process.exit(v_fallidas.length || (v_omitidas.length && process.env.TICKETS_BROWSER_ESTRICTO === "1") ? 1 : 0);
})();
