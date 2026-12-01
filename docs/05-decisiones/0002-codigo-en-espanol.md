# 0002 · Código en español con prefijos semánticos

## Contexto

El equipo y la institución trabajan en español, pero el código mezclaba nombres en inglés y en español
según quién escribió cada archivo. Con nombres genéricos (`data`, `open`, `state`) no se distinguía a
simple vista una variable de una función ni un dato de un booleano.

## Decisión

- Nombres de código, archivos y comentarios en español.
- Prefijos: variables `v_` (booleanos `v_es…`, `v_esta…`, `v_tiene…`, `v_puede…`), funciones `fn_` + verbo
  (manejadores `fn_manejar…`, setters de estado `fn_asignar…`), constantes de módulo en MAYÚSCULAS.
- Componentes, tipos y clases en PascalCase sin prefijo; hooks `use` + PascalCase.
- Se conservan los nombres del marco y de los contratos: archivos especiales de Next, `GET`/`POST`,
  `metadata`, props y atributos, campos de GraphQL/REST, variables de entorno y códigos de módulo.
- ESLint (`@typescript-eslint/naming-convention`) valida la convención; la tabla completa está en
  [CONTRIBUTING](../../CONTRIBUTING.md#5-convenciones).

## Consecuencias

- El renombrado se hizo con el servicio de lenguaje de TypeScript (cada referencia sigue a su símbolo),
  sin tocar textos, comentarios ni nombres de propiedades.
- Las props y los campos de los contratos siguen en su idioma original; traducirlas exigiría cambiar el API
  o la interfaz pública de los componentes.
- La convención se aplica también a `scripts/` (ESLint la valida en los `.cjs`); sus archivos conservan
  nombres con guiones porque se invocan por ruta desde CI, los servidores y api-tickets.
- Sin información de tipos, ESLint no distingue un booleano: el prefijo `v_es…` se cuida en la revisión.
