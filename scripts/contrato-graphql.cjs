#!/usr/bin/env node
// Valida cada consulta y mutación GraphQL del front contra el esquema del API (api-tickets: src/schema.gql).
//   node scripts/contrato-graphql.cjs <ruta-api-tickets>
// Detecta campos, argumentos o tipos que el API ya no tiene (en QA serían errores en tiempo de ejecución).
const fs = require("node:fs");
const path = require("node:path");
const { buildSchema, parse, validate, Kind } = require("graphql");

const RAIZ = path.resolve(__dirname, "..");
const API = path.resolve(process.argv[2] || "");
const ESQUEMA = buildSchema(fs.readFileSync(path.join(API, "src/schema.gql"), "utf8"));

const fn_recorrer = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const v_p = path.join(dir, e.name);
        if (e.isDirectory()) return e.name === "node_modules" ? [] : fn_recorrer(v_p);
        return /\.(ts|tsx)$/.test(v_p) && !/\.(stories|spec|test)\./.test(v_p) ? [v_p] : [];
    });

// Plantillas y cadenas que empiezan con «query» o «mutation» (sin interpolaciones).
const RE = /(`|")\s*((?:query|mutation)\b[\s\S]*?)\1/g;
const FRAGMENTOS = new Map(); // fragmentos definidos aparte, por nombre
const DOCUMENTOS = [];
for (const v_archivo of fn_recorrer(path.join(RAIZ, "src"))) {
    const v_texto = fs.readFileSync(v_archivo, "utf8");
    for (const v_m of v_texto.matchAll(/(`)\s*(fragment\s+\w+[\s\S]*?)\1/g)) {
        try {
            for (const v_d of parse(v_m[2]).definitions)
                if (v_d.kind === Kind.FRAGMENT_DEFINITION) FRAGMENTOS.set(v_d.name.value, v_m[2]);
        } catch {
            /* no es GraphQL */
        }
    }
    for (const v_m of v_texto.matchAll(RE)) {
        if (v_m[2].includes("${")) continue; // documentos armados dinámicamente: fuera de alcance
        DOCUMENTOS.push({ file: path.relative(RAIZ, v_archivo), source: v_m[2] });
    }
}

const { excepciones: EXCEPCIONES } = JSON.parse(
    fs.readFileSync(path.join(__dirname, "contrato-graphql.excepciones.json"), "utf8"),
);
let v_errores = 0,
    v_marcado = 0,
    v_conocido = 0;
for (const { file: v_archivo, source: v_fuente } of DOCUMENTOS) {
    let v_doc;
    try {
        v_doc = parse(v_fuente);
    } catch {
        continue; // texto que empieza con «query» pero no es GraphQL
    }
    // Agrega fragmentos usados y definidos en otros archivos.
    const v_usado = new Set();
    JSON.stringify(v_doc, (k, v) => (v && v.kind === Kind.FRAGMENT_SPREAD && v_usado.add(v.name.value), v));
    const v_adicional = [...v_usado].filter((n) => FRAGMENTOS.has(n) && !v_fuente.includes("fragment " + n));
    if (v_adicional.length) v_doc = parse(v_fuente + "\n" + v_adicional.map((n) => FRAGMENTOS.get(n)).join("\n"));
    v_marcado++;
    for (const v_e of validate(ESQUEMA, v_doc)) {
        const v_op = v_doc.definitions.find((d) => d.kind === Kind.OPERATION_DEFINITION);
        if (EXCEPCIONES.some((x) => x.operacion === v_op?.name?.value && x.mensaje === v_e.message)) {
            v_conocido++;
            continue;
        }
        v_errores++;
        console.log(`✗ ${v_archivo} · ${v_op?.name?.value || "(sin nombre)"}: ${v_e.message}`);
    }
}
console.log(
    `\n${v_marcado} operaciones validadas contra src/schema.gql · ${v_errores} errores` +
        (v_conocido ? ` · ${v_conocido} diferencia(s) conocida(s) del API (scripts/contrato-graphql.excepciones.json)` : ""),
);
process.exitCode = v_errores ? 1 : 0;
