// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

// Exportaciones con nombre fijo de Next.js (rutas, páginas, proxy e instrumentación).
const NOMBRES_DEL_MARCO =
    "GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|metadata|viewport|dynamic|revalidate|runtime|maxDuration|" +
    "generateMetadata|generateStaticParams|generateViewport|proxy|config|register|onRequestError";

// Convención de nombres (CONTRIBUTING, «Convenciones»): variables v_, funciones fn_ + verbo,
// constantes de módulo en MAYÚSCULAS, componentes y tipos en PascalCase, hooks use + PascalCase.
// Sin información de tipos: el prefijo de los booleanos (v_es…, v_tiene…) se cuida en la revisión.
const REGLAS_NOMBRES = [
    // Nombres que exige Next.js: se conservan.
    {
        selector: ["variable", "function"],
        filter: { regex: `^(${NOMBRES_DEL_MARCO})$`, match: true },
        format: null,
    },
    // Pantallas de módulo con su código institucional (MOD04, COM03, JUZ01).
    {
        selector: ["variable", "function"],
        filter: { regex: "^[A-Z]+\\d+$", match: true },
        format: null,
    },
    // Hooks: use + PascalCase.
    {
        selector: ["variable", "function"],
        filter: { regex: "^use[A-Z]", match: true },
        format: ["camelCase"],
    },
    // Componentes, contextos e historias: PascalCase sin prefijo.
    {
        selector: ["variable", "function"],
        filter: { regex: "^[A-Z][a-z]", match: true },
        format: ["PascalCase"],
    },
    // Constantes de módulo: MAYÚSCULAS_CON_GUION (las funciones de módulo llevan fn_).
    {
        selector: "variable",
        modifiers: ["const", "global"],
        filter: { regex: `^(fn_|use[A-Z]|[A-Z][a-z]|${NOMBRES_DEL_MARCO}$)`, match: false },
        format: ["UPPER_CASE"],
    },
    // Funciones: fn_ + verbo en camelCase.
    { selector: "function", format: ["camelCase"], prefix: ["fn_"], leadingUnderscore: "allow" },
    // Variables: v_ (datos) o fn_ (funciones) + camelCase.
    {
        selector: "variable",
        format: ["camelCase"],
        prefix: ["v_", "fn_"],
        leadingUnderscore: "allow",
    },
    // Tipos, interfaces, clases y enumeraciones.
    { selector: "typeLike", format: ["PascalCase"] },
];

// Scripts de Node: los módulos cargados con require conservan su nombre habitual (fs, path…) y lo
// que se desestructura de un módulo conserva el nombre con que se exporta.
const REGLAS_NOMBRES_SCRIPTS = [
    {
        selector: "variable",
        modifiers: ["const", "global", "destructured"],
        filter: { regex: ".", match: true },
        format: null,
    },
    {
        selector: "variable",
        modifiers: ["const", "global"],
        filter: { regex: "^(fs|path|http|https|net|os|crypto|assert|ts|util|zlib|url|vm)$", match: true },
        format: null,
    },
    ...REGLAS_NOMBRES,
];

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    // Override default ignores of eslint-config-next.
    globalIgnores([
        // Default ignores of eslint-config-next:
        ".next/**",
        "out/**",
        "build/**",
        "next-env.d.ts",
        ".next-laboratorio/**",
        ".next-oracle/**",
        "storybook-static/**",
    ]),
    ...storybook.configs["flat/recommended"],
    {
        // Scripts del laboratorio, despliegue y pruebas: CommonJS de Node.
        files: ["**/*.cjs"],
        languageOptions: { sourceType: "commonjs" },
        rules: {
            "@typescript-eslint/no-require-imports": "off",
            // En CommonJS `module` es el objeto del módulo, no un import de Next.
            "@next/next/no-assign-module-variable": "off",
        },
    },
    {
        // Parámetros y variables con «_» se ignoran a propósito (p. ej. _request).
        rules: {
            "@typescript-eslint/no-unused-vars": [
                "warn",
                { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
            ],
        },
    },
    {
        // Sistema de diseño (Atomic Design): átomos, moléculas y organismos son
        // presentacionales y no dependen de las áreas de negocio (src/features).
        files: ["src/components/{atoms,molecules,organisms}/**/*.{ts,tsx}"],
        ignores: ["**/*.stories.tsx"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    patterns: [
                        {
                            group: ["@/features/*", "**/features/*"],
                            message:
                                "El sistema de diseño no importa áreas de negocio: mueve la lógica a src/features o recibe los datos por props.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["src/**/*.{ts,tsx}"],
        rules: { "@typescript-eslint/naming-convention": ["error", ...REGLAS_NOMBRES] },
    },
    {
        files: ["scripts/**/*.cjs"],
        rules: { "@typescript-eslint/naming-convention": ["error", ...REGLAS_NOMBRES_SCRIPTS] },
    },
    // Prettier se encarga del formato; ESLint solo de errores y buenas prácticas.
    prettier,
]);

export default eslintConfig;
