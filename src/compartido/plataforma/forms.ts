import { z } from "zod";
import type { Campo } from "./types";

/**
 * Validación de formularios con zod + react-hook-form.
 *
 * Los mensajes son frases cortas y concretas («Completa «Nombre».»), iguales en
 * todos los formularios y alineadas con lo que valida el API. Cada formulario
 * declara su esquema con estos ayudantes y lo usa con `zodResolver(esquema)`.
 */
export const MENSAJES = {
    requerido: (label: string) => `Completa «${label}».`,
    maximo: (label: string, max: number) => `«${label}» admite hasta ${max} caracteres.`,
    numero: (label: string) => `Escribe un número en «${label}».`,
    rango: (label: string, min?: number, max?: number) =>
        min !== undefined && max !== undefined
            ? `«${label}» debe estar entre ${min} y ${max}.`
            : min !== undefined
              ? `«${label}» debe ser ${min} o más.`
              : `«${label}» debe ser ${max} o menos.`,
    fecha: (label: string) => `Escribe una fecha válida en «${label}».`,
    opcion: (label: string) => `Elige una opción de la lista en «${label}».`,
    enlace: (label: string) => `Pega el enlace completo en «${label}» (empieza con https://).`,
};

/** Bytes UTF-8 de un texto (las columnas VARCHAR2(n BYTE) cuentan una tilde o ñ como dos). */
export const fn_contarBytesUtf8 = (value: string) => new TextEncoder().encode(value).length;

/**
 * Texto obligatorio u opcional, sin espacios sobrantes. Con `bytes`, también se mide en bytes UTF-8,
 * como el API para columnas VARCHAR2(n BYTE).
 */
export function fn_crearEsquemaTexto(label: string, { requerido = false, max = 200, bytes = 0 } = {}) {
    const v_base = z.string().trim().max(max, MENSAJES.maximo(label, max));
    const v_medido = bytes
        ? v_base.refine(
              (v) => fn_contarBytesUtf8(v) <= bytes,
              `«${label}» admite hasta ${bytes} caracteres (las letras con tilde o ñ cuentan como dos).`,
          )
        : v_base;
    return requerido ? v_medido.refine((v) => v.length > 0, MENSAJES.requerido(label)) : v_medido;
}

/** Valor vacío ("", solo espacios o null) → undefined, para tratarlo como «sin dato» (como el API). */
const fn_obtenerVacio = (v: unknown) => (v === null || (typeof v === "string" && !v.trim()) ? undefined : v);

/**
 * Esquema de un campo de la plataforma según su definición. Reproduce las reglas del API
 * (api-tickets: platform.validation.ts `validData`): enteros desde 1, listas de hasta 100
 * personas, textos de hasta 500 caracteres (8000 en descripciones), fechas exactas y enlaces
 * http(s) sin usuario ni contraseña.
 */
export function fn_crearEsquemaCampo(field: Campo): z.ZodType {
    const { label: v_etiqueta } = field;
    let v_esquema: z.ZodType;
    switch (field.type) {
        case "number":
        case "user": {
            const v_min = field.min ?? 1;
            let v_n = z.coerce
                .number({ error: MENSAJES.numero(v_etiqueta) })
                .int(MENSAJES.numero(v_etiqueta))
                .min(v_min, MENSAJES.rango(v_etiqueta, v_min, field.max));
            if (field.max !== undefined)
                v_n = v_n.max(field.max, MENSAJES.rango(v_etiqueta, v_min, field.max));
            v_esquema =
                field.type === "user" ? z.coerce.number().int().positive(MENSAJES.opcion(v_etiqueta)) : v_n;
            break;
        }
        case "datetime":
            v_esquema = z
                .string()
                .refine(
                    (v) => /^\d{4}-\d\d-\d\dT/.test(v) && Number.isFinite(Date.parse(v)),
                    MENSAJES.fecha(v_etiqueta),
                );
            break;
        case "date":
            v_esquema = z
                .string()
                .refine(
                    (v) =>
                        /^\d{4}-\d\d-\d\d$/.test(v) &&
                        Number.isFinite(Date.parse(v)) &&
                        new Date(v).toISOString().slice(0, 10) === v,
                    MENSAJES.fecha(v_etiqueta),
                );
            break;
        case "select":
            v_esquema = field.options?.length
                ? z.enum(field.options as [string, ...string[]], { error: MENSAJES.opcion(v_etiqueta) })
                : z.string();
            break;
        case "url":
            v_esquema = z.string().refine((v) => {
                try {
                    const v_url = new URL(v.trim());
                    return ["http:", "https:"].includes(v_url.protocol) && !v_url.username && !v_url.password;
                } catch {
                    return false;
                }
            }, MENSAJES.enlace(v_etiqueta));
            break;
        case "ref":
            v_esquema = z.string().uuid(MENSAJES.opcion(v_etiqueta));
            break;
        case "boolean":
            v_esquema = z.boolean();
            break;
        case "list":
            v_esquema = z
                .array(z.coerce.number().int().positive())
                .max(100, `«${v_etiqueta}» admite hasta 100 personas.`);
            break;
        case "textarea":
            v_esquema = z.string().max(8000, MENSAJES.maximo(v_etiqueta, 8000));
            break;
        default:
            v_esquema = z.string().max(500, MENSAJES.maximo(v_etiqueta, 500));
    }
    if (field.required) {
        if (field.type === "list")
            return (v_esquema as z.ZodArray<z.ZodType>).min(1, MENSAJES.requerido(v_etiqueta));
        // Vacío o solo espacios → undefined; si falta, un solo mensaje claro en lugar del error de tipo.
        return z
            .preprocess(fn_obtenerVacio, v_esquema.optional())
            .refine((v) => v !== undefined, { error: MENSAJES.requerido(v_etiqueta) });
    }
    return z.preprocess(fn_obtenerVacio, v_esquema.optional());
}

/** Esquema de los datos de un registro (`datos`) a partir de las definiciones de sus campos. */
export function fn_crearEsquemaDatos(fields: Campo[]) {
    return z.object(Object.fromEntries(fields.map((f) => [f.key, fn_crearEsquemaCampo(f)]))).loose();
}
