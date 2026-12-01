import { fn_obtenerEntradaUbicacionNoticias } from "@/features/comunicacion/servicios/cms/ubicacionNoticias";
import {
    AccionNoticia,
    type EstadoNoticiaCms,
    type EntradaGuardarNoticiaCms,
    type VariablesGuardarNoticiaCms,
    type EntradaSeccionNoticiaCms,
    type VisibilidadNoticiaCms,
} from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import type {
    ArchivoFormularioNoticias,
    ValoresFormularioNoticias,
} from "@/features/comunicacion/componentes/FormularioNoticias";
import { fn_convertirDdmmyyyyAHoraFechaApi } from "@/compartido/utilidades/entradaFecha";
import { fn_convertirTextoAHtml } from "@/compartido/utilidades/textoHtml";

/** Qué `estado` se pide según el botón (README, "Qué hace cada botón del editor"). */
export const ESTADO_POR_ACCION: Record<AccionNoticia, EstadoNoticiaCms> = {
    [AccionNoticia.BORRADOR]: "borrador",
    [AccionNoticia.PROGRAMAR]: "programada",
    [AccionNoticia.PUBLICAR]: "publicada",
};

/**
 * Recurso nuevo del formulario que todavía no se puede enviar: la API recibe ids de recurso y falta
 * confirmar sus IDs en api-portal antes de guardar (prepareGuardarNoticiaPayload).
 * - imagen nueva;
 * - video de YouTube agregado en el formulario.
 */
export interface RecursoPendiente {
    /** Dónde va: "recurso_principal", "secciones.0" o "galeria.1" */
    destino: string;
    tipo: "imagen" | "video";
    /** Imagen nueva */
    file?: File;
    /** Video de YouTube (https://www.youtube.com/watch?v=ID) */
    url?: string;
}

export interface CargaGuardarNoticia {
    variables: VariablesGuardarNoticiaCms;
    /**
     * Recursos que prepareGuardarNoticiaPayload confirma antes de enviar la mutación.
     */
    pendientes: RecursoPendiente[];
}

/** Id numérico de la API. Los ids que no son números (p. ej. locales o del dummy) no se envían. */
const fn_aIdApi = (id: string): number | null => (/^\d+$/.test(id) ? Number(id) : null);

/**
 * Convierte los valores del formulario en las variables de `guardarNoticiaCms`
 * (README "Noticias CMS", 2026-10-06): `{ input: GuardarNoticiaCmsInput }`, en camelCase.
 * - `estado` según el botón; `visibilidad` e `idioma` siempre (son obligatorios).
 * - `slug` y `titulo` se envían siempre (son String! en el contrato).
 * - Fecha dd/mm/aaaa → ISO, 00:00 hora de Guatemala.
 * - Categoría y subcategoría van juntas en `categoriasIds`.
 * - Recurso ya guardado (imagen o video, id numérico de la API) → su id (`recursoPrincipalId`,
 *   `recursoId`, `galeriaRecursosIds`). Un video de YouTube es un recurso más (README "Noticias
 *   CMS", sección 4). Imagen o video nuevo → va a `pendientes` y su campo no se envía (en el
 *   recurso principal, backend conserva el que tenía).
 * - Las secciones van completas (reemplazan las anteriores), con `contenidoHtml`.
 * - La galería va como `galeriaRecursosIds`, en el orden de la pantalla. Es reemplazo total
 *   (README, sección 3: `[]` borra), así que se omite si algún recurso guardado no tiene id
 *   numérico (p. ej. datos de ejemplo): mejor conservar la galería que borrarla por error.
 * prepareGuardarNoticiaPayload agrega los autores confirmados del catálogo.
 */
export function fn_construirCargaGuardarNoticia(
    values: ValoresFormularioNoticias,
    noticiaId: string | null,
    accion: AccionNoticia,
    claveIdempotente: string,
): CargaGuardarNoticia {
    const v_pendientes: RecursoPendiente[] = [];

    /**
     * Id del recurso para enviar. undefined = no enviar el campo (pendiente o id no numérico);
     * null = sin recurso; número = recurso ya guardado.
     */
    const fn_aRecursoId = (
        file: ArchivoFormularioNoticias | null,
        destino: string,
    ): number | null | undefined => {
        if (!file) return null;
        if (file.file) {
            v_pendientes.push({ destino, tipo: "imagen", file: file.file });
            return undefined;
        }
        const v_idApi = fn_aIdApi(file.id);
        // Video de YouTube agregado en el formulario: aún no está registrado como recurso.
        if (file.youtubeId && file.url && v_idApi === null) {
            v_pendientes.push({ destino, tipo: "video", url: file.url });
            return undefined;
        }
        return v_idApi ?? undefined;
    };

    const v_tiempoLectura = values.tiempoLectura.trim();

    const v_entrada: EntradaGuardarNoticiaCms = {
        ...fn_obtenerEntradaUbicacionNoticias(values),
        claveIdempotente,
        slug: values.slug.trim(),
        titulo: values.titulo.trim(),
        resumen: values.resumen.trim(),
        estado: ESTADO_POR_ACCION[accion],
        visibilidad: values.visibilidad as VisibilidadNoticiaCms,
        fechaPublicacion: fn_convertirDdmmyyyyAHoraFechaApi(values.fechaPublicacion),
        idioma: values.idioma,
        tiempoLectura: v_tiempoLectura ? Number(v_tiempoLectura) : null,
        categoriasIds: [
            ...new Set([
                values.categoriaId,
                values.subcategoriaId,
                ...(values.categoriaIdsAdicionales || []),
            ]),
        ]
            .map(fn_aIdApi)
            .filter((id): id is number => id !== null),
        etiquetasIds: values.etiquetaIds.map(fn_aIdApi).filter((id): id is number => id !== null),
        secciones: values.secciones.map((section, index): EntradaSeccionNoticiaCms => {
            const v_recursoId = fn_aRecursoId(section.imagen, `secciones.${index}`);
            return {
                orden: index + 1,
                encabezado: section.encabezado.trim(),
                contenidoHtml:
                    section.contenidoHtmlOriginal !== undefined &&
                    section.contenido === section.contenidoOriginal
                        ? section.contenidoHtmlOriginal
                        : fn_convertirTextoAHtml(section.contenido),
                ...(v_recursoId !== undefined ? { recursoId: v_recursoId } : {}),
            };
        }),
    };

    const v_recursoPrincipalId = fn_aRecursoId(values.archivoPrincipal, "recurso_principal");
    if (v_recursoPrincipalId !== undefined) v_entrada.recursoPrincipalId = v_recursoPrincipalId;

    const v_id = noticiaId ? fn_aIdApi(noticiaId) : null;
    if (v_id !== null) v_entrada.id = v_id;

    // Galería: ids guardados en orden; los nuevos quedan pendientes. Si un guardado no tiene id
    // numérico (undefined), no se envía el campo para no borrar la galería.
    const v_galeriaRecursosIds: number[] = [];
    let v_sinIdConocido = false;
    values.galeria.forEach((file, index) => {
        const v_pendientesAntes = v_pendientes.length;
        const v_recursoId = fn_aRecursoId(file, `galeria.${index}`);
        if (typeof v_recursoId === "number") v_galeriaRecursosIds.push(v_recursoId);
        else if (v_pendientes.length === v_pendientesAntes) v_sinIdConocido = true;
    });
    if (!v_sinIdConocido) v_entrada.galeriaRecursosIds = v_galeriaRecursosIds;

    return { variables: { input: v_entrada }, pendientes: v_pendientes };
}
