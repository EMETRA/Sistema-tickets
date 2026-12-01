import {
    EstadoNoticia,
    EstadoNotificacion,
    VisibilidadNoticia,
    TipoRecurso,
} from "@/features/comunicacion/servicios/graphql/COM03/types";
import type {
    ActividadEditorialNoticia,
    CategoriaNoticia,
    NoticiaDetalle,
    ElementoListaNoticia,
    RecursoNoticia,
} from "@/features/comunicacion/servicios/graphql/COM03/types";
export type DtoRecursoCms = {
    id: number;
    tipo: string;
    url: string;
    tipo_mime?: string | null;
    ancho?: number | null;
    alto?: number | null;
    duracion_segundos?: number | null;
    texto_alternativo?: string | null;
    pie_imagen?: string | null;
    creditos?: string | null;
};
export type DtoNoticiasCms = {
    actividadEditorial?: ActividadEditorialNoticia;
    creado_por?: number | null;
    actualizado_por?: number | null;
    creado?: string | null;
    actualizado?: string | null;
    ubicacion?: string | null;
    latitud?: number | null;
    longitud?: number | null;
    id: number;
    titulo: string;
    slug: string;
    idioma: string;
    estado: string;
    visibilidad: string;
    resumen?: string | null;
    fecha_publicacion?: string | null;
    tiempo_lectura?: number | null;
    autor?: { id: number; nombre: string } | null;
    autores?: { id: number; nombre: string; rol: string; orden: number }[];
    categorias?: { id: number; nombre: string; slug: string }[];
    etiquetas?: { id: number }[];
    recurso_principal?: DtoRecursoCms | null;
    secciones?: {
        id: number;
        orden: number;
        encabezado?: string | null;
        contenido_html?: string | null;
        recurso?: DtoRecursoCms | null;
    }[];
    galeria?: { orden: number; recurso: DtoRecursoCms }[];
    notificacionPush?: {
        estado: string;
        versionPublicacion?: number;
        alcance?: string;
    };
};
const ESTADOS_EMPUJE: Record<string, EstadoNotificacion> = {
    enviada: EstadoNotificacion.ENVIADO,
    pendiente: EstadoNotificacion.PENDIENTE,
    fallida: EstadoNotificacion.ERROR,
    parcial: EstadoNotificacion.PARCIAL,
    incierta: EstadoNotificacion.INCIERTA,
    sin_destinatarios: EstadoNotificacion.SIN_DESTINATARIOS,
    sin_publicacion: EstadoNotificacion.SIN_PUBLICACION,
    no_disponible: EstadoNotificacion.NO_DISPONIBLE,
};
export function fn_empujarEstado(estado?: string): EstadoNotificacion {
    return ESTADOS_EMPUJE[estado || ""] || EstadoNotificacion.NO_DISPONIBLE;
}
export function fn_obtenerUrlMediosCms(url: string): string {
    return url.startsWith("/uploads/noticias/") ? `/api/COM03/media/${url.slice("/uploads/".length)}` : url;
}
export function fn_mapearRecurso(dto?: DtoRecursoCms | null): RecursoNoticia | null {
    if (!dto) return null;
    return {
        id: String(dto.id),
        tipo: dto.tipo as TipoRecurso,
        url: fn_obtenerUrlMediosCms(dto.url),
        tipoMime: dto.tipo_mime ?? null,
        ancho: dto.ancho ?? null,
        alto: dto.alto ?? null,
        duracionSegundos: dto.duracion_segundos ?? null,
        textoAlternativo: dto.texto_alternativo ?? null,
        pieImagen: dto.pie_imagen ?? null,
        creditos: dto.creditos ?? null,
    };
}
export function fn_mapearNoticia(dto: DtoNoticiasCms): ElementoListaNoticia {
    const fn_obtenerActor = (id?: number | null) =>
        id && Number.isSafeInteger(id) && id > 0 ? { id, nombre: null } : null;
    return {
        actividadEditorial: dto.actividadEditorial ?? {
            creadoPor: fn_obtenerActor(dto.creado_por),
            actualizadoPor: fn_obtenerActor(dto.actualizado_por),
            creadoEn: dto.creado ?? null,
            actualizadoEn: dto.actualizado ?? null,
        },
        id: String(dto.id),
        titulo: dto.titulo,
        slug: dto.slug,
        idioma: dto.idioma,
        estado: dto.estado.toUpperCase() as EstadoNoticia,
        visibilidad: dto.visibilidad as VisibilidadNoticia,
        autor: dto.autor?.nombre || "",
        fecha: dto.fecha_publicacion ?? null,
        estadoNotificacion: fn_empujarEstado(dto.notificacionPush?.estado),
    };
}
export function fn_mapearDetalle(dto: DtoNoticiasCms, categorias: CategoriaNoticia[]): NoticiaDetalle {
    const v_ids = (dto.categorias || []).map((c) => String(c.id));
    const v_raiz = v_ids.find((id) => categorias.find((c) => c.id === id)?.categoriaPadreId === null) || null;
    const v_hijo = v_raiz
        ? v_ids.find(
              (id) => categorias.find((c) => c.id === id)?.categoriaPadreId === v_raiz && id !== v_raiz,
          ) || null
        : null;
    return {
        ...fn_mapearNoticia(dto),
        resumen: dto.resumen || "",
        ubicacion: dto.ubicacion ?? null,
        latitud: dto.latitud ?? null,
        longitud: dto.longitud ?? null,
        categoriaId: v_raiz,
        subcategoriaId: v_hijo,
        categoriaIdsAdicionales: v_ids.filter((id) => id !== v_raiz && id !== v_hijo),
        etiquetaIds: (dto.etiquetas || []).map((e) => String(e.id)),
        fechaPublicacion: dto.fecha_publicacion ?? null,
        tiempoLectura: dto.tiempo_lectura ?? null,
        recursoPrincipal: fn_mapearRecurso(dto.recurso_principal),
        autores: dto.autores || [],
        secciones: (dto.secciones || []).map((s) => ({
            id: String(s.id),
            orden: s.orden,
            encabezado: s.encabezado || "",
            contenidoHtml: s.contenido_html || "",
            recurso: fn_mapearRecurso(s.recurso),
        })),
        galeria: [...(dto.galeria || [])]
            .sort((a, b) => a.orden - b.orden)
            .flatMap((g) => {
                const v_r = fn_mapearRecurso(g.recurso);
                return v_r ? [v_r] : [];
            }),
        adjuntos: [],
    };
}
export type DtoCategoriaCms = {
    id: number;
    nombre: string;
    slug: string;
    padre?: { id: number } | number | null;
};
export function fn_mapearCategoria(c: DtoCategoriaCms): CategoriaNoticia {
    const v_padre = typeof c.padre === "object" ? c.padre?.id : c.padre;
    return {
        id: String(c.id),
        nombre: c.nombre,
        slug: c.slug,
        categoriaPadreId: v_padre == null ? null : String(v_padre),
    };
}
