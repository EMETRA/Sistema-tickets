"use client";

import { useCallback, useMemo, useState } from "react";
import { TipoRecurso, type NoticiaDetalle, type RecursoNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import type {
    ErroresFormularioNoticias,
    ArchivoFormularioNoticias,
    SeccionFormularioNoticias,
    CampoTextoFormularioNoticias,
    ValoresFormularioNoticias,
    CampoSeccionNoticias,
} from "@/features/comunicacion/componentes/FormularioNoticias";
import {
    fn_convertirFechaApiADdmmyyyy,
    fn_convertirDdmmyyyyAFechaIso,
    fn_obtenerFechaIsoHoyGuatemala,
} from "@/compartido/utilidades/entradaFecha";
import { fn_generarSlug } from "@/compartido/utilidades/generarSlug";
import { fn_interpretarIdYoutube, fn_convertirAUrlYoutube } from "@/compartido/utilidades/youtube";
import { fn_convertirHtmlATexto } from "@/compartido/utilidades/textoHtml";
import { PREDETERMINADOS_FORMULARIO_NOTICIAS } from "../constantes";
import {
    fn_validarFormularioNoticias,
    type ModoValidacionNoticias,
} from "../esquemas/formularioNoticias.esquema";

/**
 * Qué hace el botón Publicar según la fecha (dd/mm/aaaa): fecha futura = programar.
 */
export type IntencionPublicacion = "publicar" | "programar";

let v_secuenciaIdLocal = 0;
const MARCA_ID_LOCAL = "-nuevo-";
const fn_obtenerIdLocalNuevo = (prefix: string) =>
    `${prefix}${MARCA_ID_LOCAL}${Date.now()}-${v_secuenciaIdLocal++}`;

/** true si el id lo generó el formulario (sección o archivo que aún no existe en backend) */
export const fn_esIdLocal = (id: string) => id.includes(MARCA_ID_LOCAL);

const fn_obtenerSeccionVacia = (): SeccionFormularioNoticias => ({
    id: fn_obtenerIdLocalNuevo("seccion"),
    encabezado: "",
    contenido: "",
    imagen: null,
});

const fn_desdeArchivo = (file: File): ArchivoFormularioNoticias => ({
    id: fn_obtenerIdLocalNuevo("archivo"),
    name: file.name,
    sizeBytes: file.size,
    mimeType: file.type,
    file,
});

/** TB_RECURSO no guarda nombre de archivo: se toma el último segmento de la URL. */
const fn_obtenerNombreDesdeUrl = (url: string, fallback: string) => {
    const v_ultimoSegmento = url.split(/[?#]/)[0].split("/").filter(Boolean).pop();
    return v_ultimoSegmento ? decodeURIComponent(v_ultimoSegmento) : fallback;
};

/** Video de YouTube agregado por enlace (no es un archivo: no se sube). */
const NOMBRE_YOUTUBE = "Video de YouTube";
const MIME_YOUTUBE = "video/youtube";

const fn_desdeYoutube = (
    url: string,
    youtubeId: string,
    id = fn_obtenerIdLocalNuevo("video"),
): ArchivoFormularioNoticias => ({
    id,
    name: NOMBRE_YOUTUBE,
    sizeBytes: null,
    mimeType: MIME_YOUTUBE,
    file: null,
    url,
    youtubeId,
});

const fn_desdeRecurso = (recurso: RecursoNoticia): ArchivoFormularioNoticias => {
    // Los videos guardados son enlaces de YouTube (ya no hay MP4).
    const v_idYoutube =
    recurso.tipo === TipoRecurso.VIDEO ? fn_interpretarIdYoutube(recurso.url) : null;
    if (v_idYoutube)
        return fn_desdeYoutube(fn_convertirAUrlYoutube(v_idYoutube), v_idYoutube, recurso.id);
    return {
        id: recurso.id,
        name: fn_obtenerNombreDesdeUrl(
            recurso.url,
            recurso.textoAlternativo ?? `Recurso ${recurso.id}`,
        ),
        sizeBytes: null,
        mimeType: recurso.tipoMime ?? "",
        file: null,
        url: recurso.url,
    };
};

const fn_obtenerValoresVacios = (): ValoresFormularioNoticias => ({
    ubicacion: "",
    latitud: "",
    longitud: "",
    titulo: "",
    resumen: "",
    autor: PREDETERMINADOS_FORMULARIO_NOTICIAS.autor,
    categoriaId: "",
    subcategoriaId: "",
    etiquetaIds: [],
    idioma: PREDETERMINADOS_FORMULARIO_NOTICIAS.idioma,
    visibilidad: PREDETERMINADOS_FORMULARIO_NOTICIAS.visibilidad,
    fechaPublicacion: "",
    slug: "",
    tiempoLectura: "",
    archivoPrincipal: null,
    secciones: [fn_obtenerSeccionVacia()],
    galeria: [],
});

const fn_obtenerValoresDesdeDetalle = (noticia: NoticiaDetalle): ValoresFormularioNoticias => ({
    ubicacion: noticia.ubicacion || "",
    latitud: noticia.latitud == null ? "" : String(noticia.latitud),
    longitud: noticia.longitud == null ? "" : String(noticia.longitud),
    categoriaIdsAdicionales: noticia.categoriaIdsAdicionales,
    titulo: noticia.titulo,
    resumen: noticia.resumen,
    autor: noticia.autor,
    categoriaId: noticia.categoriaId ?? "",
    subcategoriaId: noticia.subcategoriaId ?? "",
    etiquetaIds: noticia.etiquetaIds,
    idioma: noticia.idioma,
    visibilidad: noticia.visibilidad,
    // La API guarda ISO; el formulario muestra dd/mm/aaaa.
    fechaPublicacion: fn_convertirFechaApiADdmmyyyy(noticia.fechaPublicacion),
    slug: noticia.slug,
    tiempoLectura:
    noticia.tiempoLectura !== null ? String(noticia.tiempoLectura) : "",
    archivoPrincipal: noticia.recursoPrincipal
        ? fn_desdeRecurso(noticia.recursoPrincipal)
        : null,
    secciones:
    noticia.secciones.length > 0
        ? [...noticia.secciones]
            .sort((a, b) => a.orden - b.orden)
            .map((seccion) => ({
                id: seccion.id,
                encabezado: seccion.encabezado,
                // El textarea edita texto plano; al guardar se vuelve a convertir con textToHtml.
                contenido: fn_convertirHtmlATexto(seccion.contenidoHtml),
                contenidoOriginal: fn_convertirHtmlATexto(seccion.contenidoHtml),
                contenidoHtmlOriginal: seccion.contenidoHtml,
                imagen: seccion.recurso ? fn_desdeRecurso(seccion.recurso) : null,
            }))
        : [fn_obtenerSeccionVacia()],
    // La UI muestra galería y adjuntos en una sola lista ("Galería y adjuntos").
    galeria: [...noticia.galeria, ...noticia.adjuntos].map(fn_desdeRecurso),
});

/**
 * Estado del formulario de noticias (crear / editar).
 * El componente que lo usa debe montarse cuando `initial` ya está disponible
 * (en edición, después de cargar el detalle), porque solo se lee al inicio.
 */
export function useFormularioNoticias(initial: NoticiaDetalle | null = null) {
    const [v_valores, fn_asignarValores] = useState<ValoresFormularioNoticias>(() =>
        initial ? fn_obtenerValoresDesdeDetalle(initial) : fn_obtenerValoresVacios(),
    );
    const [v_errores, fn_asignarErrores] = useState<ErroresFormularioNoticias>({});
    // En edición el slug ya existe: no se vuelve a sugerir desde el título.
    const [v_estaSlugEditado, fn_asignarEstaSlugEditado] = useState(Boolean(initial));

    const fn_limpiarErrores = useCallback((...paths: string[]) => {
        fn_asignarErrores((prev) => {
            if (!paths.some((path) => prev[path])) return prev;
            const v_siguiente = { ...prev };
            paths.forEach((path) => delete v_siguiente[path]);
            return v_siguiente;
        });
    }, []);

    const fn_asignarTitulo = useCallback(
        (titulo: string) => {
            fn_asignarValores((prev) => ({
                ...prev,
                titulo,
                slug: v_estaSlugEditado ? prev.slug : fn_generarSlug(titulo),
            }));
            fn_limpiarErrores("titulo", ...(v_estaSlugEditado ? [] : ["slug"]));
        },
        [v_estaSlugEditado, fn_limpiarErrores],
    );

    const fn_asignarSlug = useCallback(
        (slug: string) => {
            // Si el usuario borra el slug, se vuelve a sugerir desde el título.
            const v_esLimpiado = slug.trim() === "";
            fn_asignarEstaSlugEditado(!v_esLimpiado);
            fn_asignarValores((prev) => ({
                ...prev,
                slug: v_esLimpiado ? fn_generarSlug(prev.titulo) : slug,
            }));
            fn_limpiarErrores("slug");
        },
        [fn_limpiarErrores],
    );

    const fn_asignarCampo = useCallback(
        (field: CampoTextoFormularioNoticias, value: string) => {
            fn_asignarValores((prev) => ({
                ...prev,
                [field]: value,
                // Al cambiar de categoría, la subcategoría anterior deja de ser válida.
                ...(field === "categoriaId" && value !== prev.categoriaId
                    ? { subcategoriaId: "" }
                    : {}),
            }));
            fn_limpiarErrores(field);
        },
        [fn_limpiarErrores],
    );

    const fn_asignarEtiquetas = useCallback((etiquetaIds: string[]) => {
        fn_asignarValores((prev) => ({ ...prev, etiquetaIds }));
    }, []);

    const fn_asignarArchivoPrincipal = useCallback(
        (file: File | null) => {
            fn_asignarValores((prev) => ({
                ...prev,
                archivoPrincipal: file ? fn_desdeArchivo(file) : null,
            }));
            fn_limpiarErrores("archivoPrincipal");
        },
        [fn_limpiarErrores],
    );

    const fn_agregarSeccion = useCallback(() => {
        fn_asignarValores((prev) => ({
            ...prev,
            secciones: [...prev.secciones, fn_obtenerSeccionVacia()],
        }));
        fn_limpiarErrores("secciones");
    }, [fn_limpiarErrores]);

    const fn_actualizarSeccion = useCallback(
        (sectionId: string, field: CampoSeccionNoticias, value: string) => {
            fn_asignarValores((prev) => ({
                ...prev,
                secciones: prev.secciones.map((section) =>
                    section.id === sectionId ? { ...section, [field]: value } : section,
                ),
            }));
            const v_indice = v_valores.secciones.findIndex(
                (section) => section.id === sectionId,
            );
            if (v_indice !== -1) fn_limpiarErrores(`secciones.${v_indice}.${field}`);
        },
        [v_valores.secciones, fn_limpiarErrores],
    );

    const fn_asignarImagenSeccion = useCallback(
        (sectionId: string, file: File | null) => {
            fn_asignarValores((prev) => ({
                ...prev,
                secciones: prev.secciones.map((section) =>
                    section.id === sectionId
                        ? { ...section, imagen: file ? fn_desdeArchivo(file) : null }
                        : section,
                ),
            }));
        },
        [],
    );

    // Mover o eliminar secciones cambia los índices: se limpian los errores de secciones.
    const fn_limpiarErroresSeccion = useCallback(() => {
        fn_asignarErrores((prev) => {
            const v_claves = Object.keys(prev).filter((key) =>
                key.startsWith("secciones"),
            );
            if (v_claves.length === 0) return prev;
            const v_siguiente = { ...prev };
            v_claves.forEach((key) => delete v_siguiente[key]);
            return v_siguiente;
        });
    }, []);

    const fn_moverSeccion = useCallback(
        (sectionId: string, direction: "up" | "down") => {
            fn_asignarValores((prev) => {
                const v_indice = prev.secciones.findIndex(
                    (section) => section.id === sectionId,
                );
                const v_destino = direction === "up" ? v_indice - 1 : v_indice + 1;
                if (v_indice === -1 || v_destino < 0 || v_destino >= prev.secciones.length)
                    return prev;
                const v_secciones = [...prev.secciones];
                [v_secciones[v_indice], v_secciones[v_destino]] = [
                    v_secciones[v_destino],
                    v_secciones[v_indice],
                ];
                return { ...prev, secciones: v_secciones };
            });
            fn_limpiarErroresSeccion();
        },
        [fn_limpiarErroresSeccion],
    );

    const fn_quitarSeccion = useCallback(
        (sectionId: string) => {
            fn_asignarValores((prev) => {
                if (prev.secciones.length <= 1) return prev;
                return {
                    ...prev,
                    secciones: prev.secciones.filter(
                        (section) => section.id !== sectionId,
                    ),
                };
            });
            fn_limpiarErroresSeccion();
        },
        [fn_limpiarErroresSeccion],
    );

    const fn_agregarArchivosGaleria = useCallback((files: File[]) => {
        fn_asignarValores((prev) => ({
            ...prev,
            galeria: [...prev.galeria, ...files.map(fn_desdeArchivo)],
        }));
    }, []);

    // Videos de YouTube: en el recurso principal y en la sección reemplazan lo que había.
    const fn_asignarVideoPrincipal = useCallback(
        (url: string, youtubeId: string) => {
            fn_asignarValores((prev) => ({
                ...prev,
                archivoPrincipal: fn_desdeYoutube(url, youtubeId),
            }));
            fn_limpiarErrores("archivoPrincipal");
        },
        [fn_limpiarErrores],
    );

    const fn_asignarVideoSeccion = useCallback(
        (sectionId: string, url: string, youtubeId: string) => {
            fn_asignarValores((prev) => ({
                ...prev,
                secciones: prev.secciones.map((section) =>
                    section.id === sectionId
                        ? { ...section, imagen: fn_desdeYoutube(url, youtubeId) }
                        : section,
                ),
            }));
        },
        [],
    );

    const fn_agregarVideoGaleria = useCallback((url: string, youtubeId: string) => {
        fn_asignarValores((prev) => ({
            ...prev,
            galeria: [...prev.galeria, fn_desdeYoutube(url, youtubeId)],
        }));
    }, []);

    /** Marca un error que viene de backend en un campo (p. ej. slug repetido). */
    const fn_asignarErrorCampo = useCallback((path: string, message: string) => {
        fn_asignarErrores((prev) => ({ ...prev, [path]: message }));
    }, []);

    const fn_quitarArchivoGaleria = useCallback((fileId: string) => {
        fn_asignarValores((prev) => ({
            ...prev,
            galeria: prev.galeria.filter((file) => file.id !== fileId),
        }));
    }, []);

    /**
   * Valida con Zod según el modo. Devuelve true si es válido.
   */
    const fn_validar = useCallback(
        (mode: ModoValidacionNoticias): boolean => {
            const v_siguientesErrores = fn_validarFormularioNoticias(v_valores, mode);
            fn_asignarErrores(v_siguientesErrores);
            return Object.keys(v_siguientesErrores).length === 0;
        },
        [v_valores],
    );

    // Fecha posterior a hoy (hora de Guatemala) = programar; hoy o antes = publicar ya.
    const v_intencionPublicacion: IntencionPublicacion = useMemo(() => {
        const v_fecha = fn_convertirDdmmyyyyAFechaIso(v_valores.fechaPublicacion);
        return v_fecha && v_fecha > fn_obtenerFechaIsoHoyGuatemala() ? "programar" : "publicar";
    }, [v_valores.fechaPublicacion]);

    return {
        values: v_valores,
        errors: v_errores,
        publishIntent: v_intencionPublicacion,
        validate: fn_validar,
        setTitle: fn_asignarTitulo,
        setSlug: fn_asignarSlug,
        setField: fn_asignarCampo,
        setTags: fn_asignarEtiquetas,
        setMainFile: fn_asignarArchivoPrincipal,
        addSection: fn_agregarSeccion,
        updateSection: fn_actualizarSeccion,
        setSectionImage: fn_asignarImagenSeccion,
        moveSection: fn_moverSeccion,
        removeSection: fn_quitarSeccion,
        addGalleryFiles: fn_agregarArchivosGaleria,
        removeGalleryFile: fn_quitarArchivoGaleria,
        setMainVideo: fn_asignarVideoPrincipal,
        setSectionVideo: fn_asignarVideoSeccion,
        addGalleryVideo: fn_agregarVideoGaleria,
        setFieldError: fn_asignarErrorCampo,
    };
}
