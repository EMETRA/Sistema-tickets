# Estructura del código (`src/`)

El Panel combina **Atomic Design global** con **feature first**:

| Capa | Carpeta | Qué contiene | Puede importar |
| --- | --- | --- | --- |
| **Páginas** | `src/app` | Rutas de Next (`page.tsx`, `layout.tsx`) y BFF (`app/api`). Delgadas: solo componen. | Todo lo demás. |
| **Sistema de diseño** | `src/components/{atoms,molecules,organisms,templates}` | Piezas visuales reutilizables, sin datos de un área: botones, campos, avisos (`AvisoEstado`), `Esqueleto`, plantillas. | `src/compartido`, otras piezas del sistema de diseño. |
| **Áreas** | `src/features/<área>` | Todo lo de un área de negocio, junto. | El sistema de diseño, `src/compartido` y, con moderación, otras áreas. |
| **Compartido** | `src/compartido/<tema>` | Infraestructura que usan varias áreas. | El sistema de diseño solo si es inevitable. |

## Dentro de un área

```text
src/features/tickets/
  pantallas/    vistas completas que usa una página de src/app
  componentes/  piezas con datos y reglas del área (Componente/Componente.tsx + .module.scss + .stories.tsx)
  hooks/        hooks del área (use…)
  servicios/    contratos y llamadas: graphql/, clientes REST, tipos
```

Crea solo las subcarpetas que el área necesite.

## Compartido

| Carpeta | Contenido |
| --- | --- |
| `api` | Cliente GraphQL, errores, catálogo de aplicaciones y contratos de varias áreas |
| `plataforma` | Cliente del API de plataforma (`useConsultaPlataforma`, `fn_consultarPlataforma`), contexto, formularios, fechas |
| `configuracion` | Registro de aplicaciones, rutas protegidas y permisos por rol |
| `autenticacion` | Adaptadores de identidad y recuperación de acceso |
| `estado` / `contexto` | Estado global (Zustand) y proveedores de React |
| `observabilidad` | Registro saneado de incidencias del servidor |
| `tema` / `fuentes` | Tokens de diseño (`pnpm tokens`) y tipografías |
| `tipos` / `utilidades` | Tipos y funciones pequeñas sin React |

## Áreas actuales

`accesos`, `ajustes`, `aplicaciones`, `auditoria`, `calendario`, `cct`, `comunicacion`, `espacio`
(enrutador de la plataforma), `financiero`, `infraestructura`, `inicio`, `juzgado`, `manuales`,
`metricas`, `navegacion` (buscador ⌘K), `notificaciones`, `personas`, `pmt`, `recorrido`,
`registros`, `rrhh`, `sesion`, `tickets`, `vehiculos`, `vivi`.

## Reglas

- ESLint impide que átomos, moléculas u organismos importen `@/features/*`. Si una pieza visual
  necesita datos, recíbelos por props; si necesita consultar el API, es de un área.
- Una pieza baja a un área solo si tiene datos o reglas de esa área. Lo visual y genérico queda en
  `src/components` aunque hoy lo use una sola área.
- Las historias de Storybook viven junto al componente (`*.stories.tsx`).
- Cada componente puede tener su `index.tsx`; no hay barriles que reexporten carpetas completas
  (`@/…/graphql`, `@/…/hooks`): importa el archivo directo.
