#!/usr/bin/env node
/**
 * pnpm laboratorio → Panel real + api-tickets + api-autenticacion + Oracle local (datos ficticios).
 * El orquestador vive en api-tickets (laboratorio/oracle/lab.cjs); este script lo encuentra y le
 * indica dónde está este Panel. Argumentos extra se pasan tal cual, por ejemplo:
 *
 *   pnpm laboratorio                 # levanta Oracle si hace falta e inicia los tres servicios
 *   pnpm laboratorio --sin-compilar  # sin recompilar los APIs
 *   pnpm laboratorio parar           # detiene Oracle y el buzón (conserva los datos)
 *
 * Ubicación de los APIs: TICKETS_API_DIR / TICKETS_ORACLE_AUTH_DIR, o carpetas hermanas
 * (../../apis/api-tickets y ../../apis/api-autenticacion, o ../api-tickets).
 */
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const PANEL = path.resolve(__dirname, "../..");
const CANDIDATOS = process.env.TICKETS_API_DIR
    ? [process.env.TICKETS_API_DIR]
    : ["../../apis/api-tickets", "../api-tickets", "../apis/api-tickets"];
const API = CANDIDATOS
    .map((d) => path.resolve(PANEL, d))
    .find((d) => fs.existsSync(path.join(d, "laboratorio/oracle/lab.cjs")));
if (!API) {
    console.error(
        "No se encontró api-tickets con laboratorio/oracle/lab.cjs.\n" +
            "Buscado en: " +
            CANDIDATOS.map((d) => path.resolve(PANEL, d)).join(", ") +
            "\nClona api-tickets (rama QA) junto a este repositorio o define TICKETS_API_DIR.",
    );
    process.exit(1);
}
const LAB = path.join(API, "laboratorio/oracle/lab.cjs");
const ENTORNO = { ...process.env, TICKETS_ORACLE_PANEL_DIR: PANEL };
const fn_ejecutar = (...args) => spawnSync(process.execPath, [LAB, ...args], { stdio: "inherit", env: ENTORNO }).status ?? 1;

const [COMANDO, ...ARGUMENTOS_RESTANTES] = process.argv.slice(2);
if (COMANDO && !COMANDO.startsWith("-")) process.exit(fn_ejecutar(COMANDO, ...ARGUMENTOS_RESTANTES));
// Sin comando: levantar (idempotente) e iniciar.
const LEVANTADO = fn_ejecutar("levantar");
if (LEVANTADO !== 0) process.exit(LEVANTADO);
process.exit(fn_ejecutar("iniciar", ...process.argv.slice(2)));
