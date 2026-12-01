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

const panel = path.resolve(__dirname, "../..");
const candidatos = process.env.TICKETS_API_DIR
    ? [process.env.TICKETS_API_DIR]
    : ["../../apis/api-tickets", "../api-tickets", "../apis/api-tickets"];
const api = candidatos
    .map((d) => path.resolve(panel, d))
    .find((d) => fs.existsSync(path.join(d, "laboratorio/oracle/lab.cjs")));
if (!api) {
    console.error(
        "No se encontró api-tickets con laboratorio/oracle/lab.cjs.\n" +
            "Buscado en: " +
            candidatos.map((d) => path.resolve(panel, d)).join(", ") +
            "\nClona api-tickets (rama QA) junto a este repositorio o define TICKETS_API_DIR.",
    );
    process.exit(1);
}
const lab = path.join(api, "laboratorio/oracle/lab.cjs");
const env = { ...process.env, TICKETS_ORACLE_PANEL_DIR: panel };
const ejecutar = (...args) => spawnSync(process.execPath, [lab, ...args], { stdio: "inherit", env }).status ?? 1;

const [comando, ...resto] = process.argv.slice(2);
if (comando && !comando.startsWith("-")) process.exit(ejecutar(comando, ...resto));
// Sin comando: levantar (idempotente) e iniciar.
const levantado = ejecutar("levantar");
if (levantado !== 0) process.exit(levantado);
process.exit(ejecutar("iniciar", ...process.argv.slice(2)));
