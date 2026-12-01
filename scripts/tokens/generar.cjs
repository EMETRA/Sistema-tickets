#!/usr/bin/env node
// Genera los estilos a partir de la fuente única src/compartido/tema/tokens.json.
//   pnpm tokens          → escribe src/compartido/tema/tokens.css y src/compartido/tema/colors.scss
//   pnpm tokens:check    → falla si los archivos generados no están al día (CI)
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.resolve(__dirname, "../..");
const TOKENS = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/compartido/tema/tokens.json"), "utf8"));
const ENCABEZADO = "Generado por scripts/tokens/generar.cjs desde src/compartido/tema/tokens.json. No editar a mano.";

const fn_obtenerDeclaracion = (obj) =>
    Object.entries(obj)
        .filter(([k]) => !k.startsWith("$"))
        .map(([k, v]) => `  ${k.startsWith("--") ? k : "--" + k}: ${v};`)
        .join("\n");

/** Paleta → { "--paleta-azul-1": "#…" } (listas numeradas desde 1; grupos con nombre). */
function fn_obtenerVariablesPaleta() {
    const v_salida = {};
    for (const [v_grupo, v_valores] of Object.entries(TOKENS.paleta)) {
        if (Array.isArray(v_valores)) v_valores.forEach((v, i) => (v_salida[`--paleta-${v_grupo}-${i + 1}`] = v));
        else for (const [v_nombre, v_v] of Object.entries(v_valores)) v_salida[`--paleta-${v_nombre}`] = v_v;
    }
    return v_salida;
}

function fn_obtenerCss() {
    return `/* ${ENCABEZADO} */

/* Tema claro (base) y paleta institucional. */
:root {
${fn_obtenerDeclaracion(TOKENS.tema.claro)}

${fn_obtenerDeclaracion(fn_obtenerVariablesPaleta())}
}

/* ── Tema oscuro ─────────────────────────────────────────────────────────
   Se activa con data-theme="dark" en <html> (Ajustes → Apariencia).
   Mismos nombres de tokens: los componentes no cambian, solo sus valores. */
:root[data-theme="dark"] {
  color-scheme: dark;
${fn_obtenerDeclaracion(TOKENS.tema.oscuro)}
}

/* ── Alto contraste (Ajustes → Lectura y accesibilidad) ──────────────────
   Textos secundarios ≥ 7:1 sobre la superficie y bordes visibles. */
:root[data-contrast="more"] {
${fn_obtenerDeclaracion(TOKENS.contraste.claro)}
}
:root[data-contrast="more"][data-theme="dark"] {
${fn_obtenerDeclaracion(TOKENS.contraste.oscuro)}
}
`;
}

function fn_obtenerScss() {
    const v_lineas = [
        `// ${ENCABEZADO}`,
        "// Los valores viven en CSS (var(--…)): siguen al tema oscuro y al alto contraste.",
        "// Para aclarar, oscurecer o dar transparencia usa color-mix(), no las funciones de color de Sass.",
        "",
        "// Alias del tema",
    ];
    for (const [v_nombre, v_token] of Object.entries(TOKENS.sass)) {
        if (v_nombre.startsWith("$")) continue;
        v_lineas.push(`$${v_nombre}: var(--tickets-${v_token}, ${TOKENS.tema.claro["tickets-" + v_token]});`);
    }
    for (const [v_grupo, v_valores] of Object.entries(TOKENS.paleta)) {
        v_lineas.push("", `// Paleta: ${v_grupo}`);
        if (Array.isArray(v_valores))
            v_valores.forEach((v, i) => v_lineas.push(`$${v_grupo}-${i + 1}: var(--paleta-${v_grupo}-${i + 1}, ${v});`));
        else for (const [v_nombre, v_v] of Object.entries(v_valores)) v_lineas.push(`$${v_nombre}: var(--paleta-${v_nombre}, ${v_v});`);
    }
    return v_lineas.join("\n") + "\n";
}

const SALIDAS = { "src/compartido/tema/tokens.css": fn_obtenerCss(), "src/compartido/tema/colors.scss": fn_obtenerScss() };
const VERIFICACION = process.argv.includes("--check");
let v_vencido = 0;
for (const [v_archivo, v_contenido] of Object.entries(SALIDAS)) {
    const v_completo = path.join(RAIZ, v_archivo);
    const v_actual = fs.existsSync(v_completo) ? fs.readFileSync(v_completo, "utf8") : "";
    if (v_actual === v_contenido) continue;
    if (VERIFICACION) {
        console.error(`✗ ${v_archivo} no está al día con tokens.json. Ejecuta: pnpm tokens`);
        v_vencido++;
    } else {
        fs.writeFileSync(v_completo, v_contenido);
        console.log(`✓ ${v_archivo}`);
    }
}
if (VERIFICACION && v_vencido) process.exit(1);
if (VERIFICACION) console.log("✓ Tokens al día");
