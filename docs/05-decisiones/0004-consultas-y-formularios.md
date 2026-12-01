# 0004 · TanStack Query para leer y react-hook-form + zod para formularios

## Contexto

Cada pantalla leía con `useEffect` + `fetch` propio: estados de carga, errores, reintentos, cancelación y
caché se resolvían de forma distinta en cada una. Los formularios validaban a mano con mensajes diferentes
para la misma regla.

## Decisión

- Lecturas con `useConsultaPlataforma` / `useConsultasPlataforma` (TanStack Query): clave común
  `["platform", ruta]`, cancelación al desmontar, reintento solo de fallas temporales y caché compartida.
  Ver [consultas.md](../02-arquitectura/consultas.md).
- Formularios con react-hook-form y esquemas zod construidos con los ayudantes de
  `src/compartido/plataforma/formularios.ts`, con los mismos límites que valida el API.
  Ver [formularios.md](../02-arquitectura/formularios.md).

## Consecuencias

- Las pantallas muestran el mismo comportamiento ante errores y comparten datos sin consultas repetidas.
- Siguen con carga imperativa los casos donde el usuario aplica filtros con un botón o se acumulan
  páginas (documentados en consultas.md).
