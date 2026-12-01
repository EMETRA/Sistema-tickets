#!/usr/bin/env node
/**
 * Colores escritos a mano en los estilos (SCSS fuera de src/compartido/tema).
 *
 * Los colores deben salir de los tokens (`var(--tickets-…)`), que siguen al tema oscuro y al alto
 * contraste. Quedan algunos heredados (gráficas, transparencias, módulos antiguos): este script
 * guarda cuántos tiene cada archivo y falla si alguno suma colores nuevos.
 *
 *   node scripts/tokens/colores.cjs           → lista los archivos con colores escritos a mano
 *   node scripts/tokens/colores.cjs --check   → falla si algún archivo supera su base
 *   node scripts/tokens/colores.cjs --base    → reescribe la base (solo después de quitar colores)
 */
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.resolve(__dirname, "../..");
const ARCHIVO_BASE = path.join(__dirname, "colores-base.json");
const HEX = /(?<![\w-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;

function fn_recorrer(dir, out = []) {
    for (const v_entrada of fs.readdirSync(dir, { withFileTypes: true })) {
        const v_completo = path.join(dir, v_entrada.name);
        if (v_entrada.isDirectory()) fn_recorrer(v_completo, out);
        else if (v_entrada.name.endsWith(".scss")) out.push(v_completo);
    }
    return out;
}

const CONTEOS = {};
for (const v_archivo of fn_recorrer(path.join(RAIZ, "src"))) {
    const v_rel = path.relative(RAIZ, v_archivo).split(path.sep).join("/");
    if (v_rel.startsWith("src/compartido/tema/")) continue;
    const v_texto = fs.readFileSync(v_archivo, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
    const v_n = (v_texto.match(HEX) || []).length;
    if (v_n) CONTEOS[v_rel] = v_n;
}
const TOTAL = Object.values(CONTEOS).reduce((a, b) => a + b, 0);

if (process.argv.includes("--base")) {
    fs.writeFileSync(ARCHIVO_BASE, JSON.stringify(Object.fromEntries(Object.entries(CONTEOS).sort()), null, 2) + "\n");
    console.log(`Base actualizada: ${TOTAL} colores en ${Object.keys(CONTEOS).length} archivos.`);
} else if (process.argv.includes("--check")) {
    const v_base = JSON.parse(fs.readFileSync(ARCHIVO_BASE, "utf8"));
    const v_sobre = Object.entries(CONTEOS).filter(([f, n]) => n > (v_base[f] || 0));
    if (v_sobre.length) {
        for (const [v_f, v_n] of v_sobre) console.error(`${v_f}: ${v_n} colores escritos a mano (base ${v_base[v_f] || 0}).`);
        console.error("Usa un token del tema (var(--tickets-…)); ver docs/02-arquitectura/linea-visual.md.");
        process.exit(1);
    }
    const v_totalBase = Object.values(v_base).reduce((a, b) => a + b, 0);
    console.log(`Colores escritos a mano: ${TOTAL} (base ${v_totalBase}).`);
    if (TOTAL < v_totalBase) console.log("Bajaron: ejecuta `node scripts/tokens/colores.cjs --base` para fijar la nueva base.");
} else {
    for (const [v_f, v_n] of Object.entries(CONTEOS).sort((a, b) => b[1] - a[1])) console.log(String(v_n).padStart(4), v_f);
    console.log(`Total: ${TOTAL}`);
}
