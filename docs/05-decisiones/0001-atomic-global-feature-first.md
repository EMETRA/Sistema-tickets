# 0001 · Atomic Design global + áreas feature first

## Contexto

El código de un área estaba repartido en `src/views`, `src/api`, `src/platform`, `src/components/client` y
carpetas sueltas de primer nivel. Para cambiar una pantalla había que recorrer varias carpetas, y el
sistema de diseño mezclaba piezas genéricas con piezas de un área (chips de estado de ticket, cabecera de
perfil). Barriles `index.ts` reexportaban carpetas completas y ocultaban dependencias.

## Decisión

- `src/components/{atoms,molecules,organisms,templates}`: sistema de diseño global, sin datos de un área.
  Una pieza genérica queda aquí aunque hoy la use una sola área.
- `src/features/<área>/{pantallas,componentes,hooks,servicios}`: todo lo de un área, junto.
- `src/compartido/<tema>`: infraestructura que usan varias áreas (cliente del API, plataforma,
  configuración, sesión, estado, observabilidad, tema).
- `src/app`: solo páginas y BFF delgados que componen.
- Sin barriles de carpeta: se importa el archivo directo.
- ESLint impide que átomos, moléculas y organismos importen `@/features/*`.

## Consecuencias

- Un área se entiende y se cambia desde una sola carpeta; las dependencias entre áreas son visibles.
- Las plantillas pueden componer áreas (por ejemplo, la plantilla del sistema con notificaciones de RRHH).
- Las rutas nuevas siguen [estructura.md](../02-arquitectura/estructura.md).
