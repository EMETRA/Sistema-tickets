import { fn_obtenerEntradaUbicacionNoticias } from "@/features/comunicacion/servicios/cms/ubicacionNoticias";
import { z } from "zod";
import type { ErroresFormularioNoticias } from "@/features/comunicacion/componentes/FormularioNoticias";
import { fn_convertirDdmmyyyyAFechaIso } from "@/compartido/utilidades/entradaFecha";

const fn_obtenerTextoObligatorio = (message: string) => z.string().trim().min(1, message);

const FECHA_INVALIDA = "Ingresa una fecha válida con el formato dd/mm/aaaa";
const fn_esFechaValida = (value: string) => fn_convertirDdmmyyyyAFechaIso(value) !== null;

const ESQUEMA_ARCHIVO = z.object({
    id: z.string(),
    name: z.string(),
    sizeBytes: z.number().nullable(),
    mimeType: z.string(),
    file: z.custom<File>().nullable(),
    url: z.string().optional(),
    /** Video de YouTube (el enlace ya se validó al agregarlo con YouTubeLinkField). */
    youtubeId: z.string().optional(),
});

const ESQUEMA_SECCION = z.object({
    id: z.string(),
    encabezado: fn_obtenerTextoObligatorio("El encabezado es obligatorio"),
    contenido: fn_obtenerTextoObligatorio("El contenido es obligatorio"),
    imagen: ESQUEMA_ARCHIVO.nullable(),
});

/**
 * Validación completa: se usa al publicar/programar y en la vista previa.
 */
export const ESQUEMA_PUBLICACION_NOTICIAS = z.object({
    titulo: fn_obtenerTextoObligatorio("El título es obligatorio"),
    resumen: fn_obtenerTextoObligatorio("El resumen es obligatorio"),
    autor: fn_obtenerTextoObligatorio("El autor es obligatorio"),
    categoriaId: fn_obtenerTextoObligatorio("Selecciona una categoría"),
    subcategoriaId: z.string(),
    etiquetaIds: z.array(z.string()),
    idioma: fn_obtenerTextoObligatorio("Selecciona un idioma"),
    visibilidad: fn_obtenerTextoObligatorio("Selecciona la visibilidad"),
    // Se escribe dd/mm/aaaa; al enviar se convierte a ISO (buildGuardarNoticiaPayload).
    fechaPublicacion: fn_obtenerTextoObligatorio("La fecha de publicación es obligatoria").refine(
        fn_esFechaValida,
        FECHA_INVALIDA,
    ),
    slug: fn_obtenerTextoObligatorio("La URL (slug) es obligatoria").regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Usa solo minúsculas, números y guiones",
    ),
    tiempoLectura: z
        .string()
        .trim()
        .refine(
            (value) => value === "" || (/^\d+$/.test(value) && Number(value) > 0),
            "Ingresa un número entero mayor a 0",
        ),
    // TODO [COM03-BACKEND]: opcional mientras no exista la subida de imágenes (#3). Cuando exista,
    // volver a exigirla: .refine((value) => value !== null, "La imagen o video principal es obligatorio")
    // y quitar mainFileRequired={false} en NewsFormView.
    archivoPrincipal: ESQUEMA_ARCHIVO.nullable(),
    secciones: z.array(ESQUEMA_SECCION).min(1, "Agrega al menos una sección"),
    galeria: z.array(ESQUEMA_ARCHIVO),
});

/**
 * Validación de borrador: solo exige el título. La fecha es opcional, pero si se escribe
 * debe ser válida (si no, se perdería en silencio al enviarla).
 */
export const ESQUEMA_BORRADOR_NOTICIAS = z.object({
    titulo: fn_obtenerTextoObligatorio("El título es obligatorio"),
    fechaPublicacion: z
        .string()
        .trim()
        .refine((value) => value === "" || fn_esFechaValida(value), FECHA_INVALIDA),
});

export type ModoValidacionNoticias = "publicar" | "borrador";

/**
 * Valida los valores y devuelve los errores por ruta ("titulo", "secciones.1.contenido", ...).
 * Un objeto vacío significa que el formulario es válido.
 */
export function fn_validarFormularioNoticias(
    values: unknown,
    mode: ModoValidacionNoticias,
): ErroresFormularioNoticias {
    const v_esquema = mode === "publicar" ? ESQUEMA_PUBLICACION_NOTICIAS : ESQUEMA_BORRADOR_NOTICIAS;
    const v_resultado = v_esquema.safeParse(values);
    let v_errorUbicacion = "";
    try {
        fn_obtenerEntradaUbicacionNoticias(
            values as Parameters<typeof fn_obtenerEntradaUbicacionNoticias>[0],
        );
    } catch (e) {
        v_errorUbicacion = e instanceof Error ? e.message : "Revisa la ubicación";
    }
    if (v_resultado.success) return v_errorUbicacion ? { ubicacion: v_errorUbicacion } : {};

    const v_errores: ErroresFormularioNoticias = v_errorUbicacion ? { ubicacion: v_errorUbicacion } : {};
    v_resultado.error.issues.forEach((issue) => {
        const v_ruta = issue.path.join(".");
        if (!v_errores[v_ruta]) v_errores[v_ruta] = issue.message;
    });
    return v_errores;
}
