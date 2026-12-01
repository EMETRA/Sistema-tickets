#!/usr/bin/env node
// Compara las rutas del API del Panel que llama el front (platformFetch / platformCommand)
// con las que publica api-tickets (controladores Nest con prefijo «platform»).
//   node scripts/contrato-api.cjs <ruta-api-tickets>
// Lista las llamadas del front sin ruta equivalente en el API (en QA darían 404).
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.resolve(__dirname, "..");
const API = path.resolve(process.argv[2] || "");
const fn_recorrer = (dir, filter) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const v_p = path.join(dir, e.name);
        if (e.isDirectory()) return ["node_modules", "dist", ".next"].includes(e.name) ? [] : fn_recorrer(v_p, filter);
        return filter(v_p) ? [v_p] : [];
    });

// 1. Rutas del API: @Controller('x') + @Get('y') → /x/y (parámetros :id → comodín).
const RUTAS = [];
for (const v_archivo of fn_recorrer(path.join(API, "src"), (p) => /controller\.ts$/.test(p) && !/\.spec\./.test(p))) {
    const v_texto = fs.readFileSync(v_archivo, "utf8");
    const v_prefijo = (v_texto.match(/@Controller\(\s*['"`]([^'"`]*)['"`]/) || [])[1] ?? "";
    for (const v_m of v_texto.matchAll(/@(Get|Post|Put|Patch|Delete)\(\s*(?:['"`]([^'"`]*)['"`])?\s*\)/g)) {
        const v_completo = "/" + [v_prefijo, v_m[2] || ""].filter(Boolean).join("/");
        RUTAS.push({ method: v_m[1].toUpperCase(), path: v_completo.replace(/\/+/g, "/"), file: path.relative(API, v_archivo) });
    }
}
const fn_aRegex = (p) => new RegExp("^" + p.replace(/:[^/]+/g, "[^/]+").replace(/\*/g, ".*") + "/?$");
const PLATAFORMA_API = RUTAS.filter((r) => r.path.startsWith("/platform"));

// 2. Llamadas del front: primer argumento de platformFetch / platformCommand / usePlatformQuery, y cada
// elemento del arreglo de usePlatformQueries. Una ruta condicional (`cond ? "/ruta" : null`) se lee
// desde su primer literal.
const LLAMADAS = new Map();
const fn_agregar = (p0, file) => {
    if (!p0 || !p0.startsWith("/")) return;
    const v_clave = "/platform" + p0;
    if (!LLAMADAS.has(v_clave)) LLAMADAS.set(v_clave, new Set());
    LLAMADAS.get(v_clave).add(path.relative(RAIZ, file));
};
for (const v_archivo of fn_recorrer(path.join(RAIZ, "src"), (p) => /\.(ts|tsx)$/.test(p))) {
    const v_texto = fs.readFileSync(v_archivo, "utf8");
    for (const v_m of v_texto.matchAll(/(?:platform(?:Fetch|Command)|usePlatformQuery)\s*(?:<[^>]*>)?\(/g)) {
        let v_inicio = v_m.index + v_m[0].length;
        const v_ternario = /^\s*[^"'`(),]*\?\s*(?=["'`])/.exec(v_texto.slice(v_inicio, v_inicio + 200));
        if (v_ternario) v_inicio += v_ternario[0].length;
        fn_agregar(fn_obtenerRutaArgumento(v_texto, v_inicio)[0], v_archivo);
    }
    for (const v_m of v_texto.matchAll(/usePlatformQueries\s*(?:<[^>]*>)?\(\s*\[/g)) {
        let v_i = v_m.index + v_m[0].length;
        for (let v_n = 0; v_n < 50; v_n++) {
            const [v_p0, v_siguiente] = fn_obtenerRutaArgumento(v_texto, v_i);
            fn_agregar(v_p0, v_archivo);
            if (v_texto[v_siguiente] !== ",") break;
            v_i = v_siguiente + 1;
        }
    }
}
/**
 * Reconstruye la ruta del primer argumento: literales y plantillas se conservan; cada expresión
 * concatenada (`"/records/" + type + "/" + id`) se vuelve un segmento comodín. Se descarta la query.
 */
function fn_obtenerRutaArgumento(text, i) {
    // Devuelve [ruta, índice donde terminó el argumento].
    let v_salida = "", v_profundidad = 0;
    const fn_omitir = () => { while (/\s/.test(text[i])) i++; };
    for (;;) {
        fn_omitir();
        const v_consulta = text[i];
        if (v_consulta === '"' || v_consulta === "'" || v_consulta === "`") {
            let v_j = i + 1, v_literal = "";
            while (v_j < text.length && text[v_j] !== v_consulta) {
                if (v_consulta === "`" && text[v_j] === "$" && text[v_j + 1] === "{") {
                    let v_d = 1; v_j += 2;
                    while (v_d && v_j < text.length) { if (text[v_j] === "{") v_d++; else if (text[v_j] === "}") v_d--; v_j++; }
                    v_literal += ":x";
                    continue;
                }
                v_literal += text[v_j++];
            }
            v_salida += v_literal; i = v_j + 1;
        } else {
            // Expresión: avanza hasta "+" , "," o ")" del mismo nivel.
            let v_j = i;
            while (v_j < text.length) {
                const v_c = text[v_j];
                if ("([{".includes(v_c)) v_profundidad++;
                else if (")]}".includes(v_c)) { if (!v_profundidad) break; v_profundidad--; }
                else if ((v_c === "+" || v_c === ",") && !v_profundidad) break;
                v_j++;
            }
            // Una expresión pegada a un segmento sin «/» es un sufijo o query opcional: se ignora.
            if (v_j > i && (v_salida === "" || v_salida.endsWith("/"))) v_salida += ":x";
            i = v_j;
        }
        fn_omitir();
        if (text[i] === "+") { i++; continue; }
        break;
    }
    v_salida = v_salida.split("?")[0].replace(/(:x)+/g, ":x");
    return [v_salida.endsWith("/") ? v_salida + ":x" : v_salida, i];
}
const FALTANTE = [];
for (const [v_call, v_archivos] of LLAMADAS) {
    const v_muestra = v_call.replace(/:x/g, "seg");
    const v_callRegex = fn_aRegex(v_call);
    // Coincide si la ruta del API acepta la llamada, o si la llamada (con variables) cubre una ruta fija del API.
    if (!PLATAFORMA_API.some((r) => fn_aRegex(r.path).test(v_muestra) || v_callRegex.test(r.path.replace(/:[^/]+/g, "seg"))))
        FALTANTE.push(`${v_call}  ←  ${[...v_archivos].slice(0, 3).join(", ")}`);
}
console.log(`API: ${PLATAFORMA_API.length} rutas /platform · Front: ${LLAMADAS.size} rutas llamadas`);
console.log(FALTANTE.length ? `\nSin ruta equivalente en el API (${FALTANTE.length}):\n  ` + FALTANTE.sort().join("\n  ") : "\n✓ Todas las rutas del front existen en el API");
process.exitCode = FALTANTE.length ? 1 : 0;
