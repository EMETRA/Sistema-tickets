# Formularios: react-hook-form + zod

La validación usa **zod** con mensajes propios, cortos y concretos («Completa «Nombre».»), definidos en
`src/compartido/plataforma/formularios.ts`. Los mismos ayudantes sirven para todos los formularios y reflejan lo que valida
el API, así el error aparece antes de enviar y con el mismo texto en todas las pantallas.

## Formularios de campos fijos → react-hook-form

```tsx
const ESQUEMA_MODULO = z.object({
    name: fn_crearEsquemaTexto("Nombre del módulo", { requerido: true, max: 100 }),
    description: fn_crearEsquemaTexto("Descripción del módulo", { max: 500 }),
});
const { register, handleSubmit, reset, formState: { errors: v_errores } } = useForm({
    resolver: zodResolver(ESQUEMA_MODULO),
    defaultValues: { name: "", description: "" },
});
useEffect(() => { if (initialData) reset(initialData); }, [initialData, reset]); // editar
<form onSubmit={handleSubmit(fn_manejarEnvio)} noValidate>
    <Entrada {...register("name")} state={v_errores.name ? "error" : "default"} errorMessage={v_errores.name?.message} />
```

- `reset()` para cargar datos al editar (no `setState` dentro de un efecto).
- `useWatch` en lugar de `watch` (compatible con el compilador de React).
- `handleSubmit` evita el envío nativo del formulario (antes `ModulesForm` y `PermissionsForm` recargaban la página).

Migrados: `ModulesForm`, `PermissionsForm`, `RolesForm`, creación de ticket (`PanelCreacionTicket`),
roles de acceso (`EspacioAcceso`), inicio de sesión, activación de cuenta, recuperación de contraseña,
edición de colocación CCT (`CepoEdicionCct`) y notificaciones por correo (`MOD10`). Noticias (`FormularioNoticias`) y
juzgado (`JUZ01`) ya validaban con zod.

Cuando el servidor del front también valida (recuperación), las reglas viven en un solo módulo
(`src/compartido/autenticacion/reglasRecuperacion.ts`) que usan el formulario y la ruta, para que ambos acepten lo mismo.
Las reglas de colocación CCT (`ESQUEMA_EDICION_CCT` en `src/features/cct/servicios/cct.ts`) copian `cct/contract.ts` del API.

## Editor genérico de registros → esquema dinámico

`EditorRegistro` arma sus campos según la definición del API. Valida al guardar con
`fn_crearEsquemaDatos(fields)` (número con mínimo y máximo, fecha, opción de la lista, enlace, obligatorios) y
muestra el mensaje debajo de cada campo (`CampoPlataforma error=…`), enfocando el primero con error.

## Ayudantes (`src/compartido/plataforma/formularios.ts`)

| Ayudante | Uso |
| --- | --- |
| `fn_crearEsquemaTexto(label, { requerido, max })` | Texto sin espacios sobrantes; vacío o solo espacios cuenta como «sin completar». |
| `fn_crearEsquemaCampo(field)` | Esquema de un campo de la plataforma según su tipo. |
| `fn_crearEsquemaDatos(fields)` | Objeto `datos` de un registro. |
| `MENSAJES` | Textos de error comunes, para reutilizar en validaciones propias. |

Pruebas: `test/integracion/formularios.test.cjs`.

## Qué queda fuera

- **Filtros y búsquedas** (reportes, colas, bandejas): son campos de consulta sin reglas de negocio; se
  quedan con estado local y se aplican al enviar.
- **Formularios con estructura propia**: la campaña de RRHH (`EspacioCampanasRrhh`) arma una matriz de
  campos solicitados; valida textos con `maxLength`/`required` nativos y el periodo antes de enviar
  (cierre posterior a la apertura y a ahora, como el API). La actualización de datos de RRHH
  (`FormularioActualizacionRrhh`) deriva su borrador de la consulta y valida cada campo con los límites que envía el
  API (`maximo`, `obligatorio`, `permiteNulo`).
