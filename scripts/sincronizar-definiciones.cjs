#!/usr/bin/env node
// Copia las definiciones de recursos del API (api-tickets, src/platform/platform.definitions.ts)
// al fixture que usan el laboratorio y las pruebas: test/fixtures/platform-definitions.json.
//
//   node scripts/sincronizar-definiciones.cjs ../../apis/api-tickets           → actualiza el fixture
//   node scripts/sincronizar-definiciones.cjs ../../apis/api-tickets --check   → falla si difieren
//
// Usar la rama del API que corresponde (QA para Dev, main para main).
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const RAIZ = path.resolve(__dirname, "..");
const RAIZ_API = process.argv[2] && path.resolve(process.argv[2]);
if (!RAIZ_API) {
    console.error("Indica la carpeta de api-tickets: node scripts/sincronizar-definiciones.cjs <ruta>");
    process.exit(2);
}
const FUENTE = path.join(RAIZ_API, "src/platform/platform.definitions.ts");
const CODIGO = ts.transpileModule(fs.readFileSync(FUENTE, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const MOD = { exports: {} };
// El archivo solo importa tipos; no necesita dependencias en tiempo de ejecución.
new Function("require", "module", "exports", CODIGO)(() => ({}), MOD, MOD.exports);
const DEFINICIONES = MOD.exports.DEFINITIONS;
if (!DEFINICIONES || typeof DEFINICIONES !== "object") throw new Error("No se encontró DEFINITIONS en " + FUENTE);

const DESTINO = path.join(RAIZ, "test/fixtures/platform-definitions.json");
const SIGUIENTE = JSON.stringify(DEFINICIONES, null, 2) + "\n";
const ACTUAL = fs.existsSync(DESTINO) ? fs.readFileSync(DESTINO, "utf8") : "";
if (process.argv.includes("--check")) {
    if (JSON.stringify(JSON.parse(ACTUAL)) !== JSON.stringify(DEFINICIONES)) {
        console.error("✗ El fixture no coincide con el API. Ejecuta: node scripts/sincronizar-definiciones.cjs " + process.argv[2]);
        process.exit(1);
    }
    console.log("✓ Definiciones al día con el API");
} else {
    fs.writeFileSync(DESTINO, SIGUIENTE);
    console.log(`✓ ${Object.keys(DEFINICIONES).length} recursos copiados del API a test/fixtures/platform-definitions.json`);
}
