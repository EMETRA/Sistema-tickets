import type { OpcionSelector } from "@/components/atoms/Selector/tipos";
import type { OpcionEtiqueta } from "@/components/molecules/GrupoChipEtiqueta/tipos";

/**
 * Recurso del formulario de noticias: imagen o video de YouTube.
 * - `file` con valor: imagen nueva seleccionada por el usuario (pendiente de subir)
 * - `file` null y sin `youtubeId`: imagen ya guardada en backend (modo edición)
 * - `youtubeId` con valor: video de YouTube; `url` es https://www.youtube.com/watch?v=ID
 *   (los videos no se suben: se guardan como enlace)
 */
export interface ArchivoFormularioNoticias {
    id: string;
    name: string;
    /** null = desconocido (los recursos guardados no incluyen tamaño) */
    sizeBytes: number | null;
    mimeType: string;
    file: File | null;
    url?: string;
    youtubeId?: string;
}

/**
 * Sección de contenido de la noticia.
 */
export interface SeccionFormularioNoticias {
    contenidoHtmlOriginal?: string;
    contenidoOriginal?: string;
    id: string;
    encabezado: string;
    contenido: string;
    /** Imagen o video de YouTube de la sección (el nombre se conserva por compatibilidad). */
    imagen: ArchivoFormularioNoticias | null;
}

/**
 * Valores del formulario. Los nombres de campo siguen el input GraphQL (en español).
 */
export interface ValoresFormularioNoticias {
    ubicacion?: string;
    latitud?: string;
    longitud?: string;
    categoriaIdsAdicionales?: string[];
    titulo: string;
    resumen: string;
    /** Texto libre */
    autor: string;
    /** Id de categoría raíz (TB_CATEGORIA) */
    categoriaId: string;
    /** Id de categoría hija; vacío = sin subcategoría */
    subcategoriaId: string;
    /** Ids del catálogo TB_ETIQUETA */
    etiquetaIds: string[];
    idioma: string;
    visibilidad: string;
    /** Como la escribe la persona: dd/mm/aaaa (a la API se envía en ISO) */
    fechaPublicacion: string;
    slug: string;
    /** Texto del input; vacío = sin tiempo de lectura */
    tiempoLectura: string;
    archivoPrincipal: ArchivoFormularioNoticias | null;
    secciones: SeccionFormularioNoticias[];
    galeria: ArchivoFormularioNoticias[];
}

/**
 * Campos de texto/select editables con onFieldChange.
 */
export type CampoTextoFormularioNoticias =
    | "ubicacion"
    | "latitud"
    | "longitud"
    | "resumen"
    | "autor"
    | "categoriaId"
    | "subcategoriaId"
    | "idioma"
    | "visibilidad"
    | "fechaPublicacion"
    | "tiempoLectura";

/**
 * Errores por ruta del campo, p. ej. "titulo" o "secciones.1.contenido".
 */
export type ErroresFormularioNoticias = Record<string, string>;

export type CampoSeccionNoticias = "encabezado" | "contenido";

/**
 * Opciones de los selects del formulario.
 */
export interface OpcionesFormularioNoticias {
    categorias: OpcionSelector[];
    /** Hijas de la categoría seleccionada */
    subcategorias: OpcionSelector[];
    idiomas: OpcionSelector[];
    visibilidades: OpcionSelector[];
    /** Catálogo de etiquetas */
    etiquetas: OpcionEtiqueta[];
}

/**
 * Tipos de archivo aceptados por cada zona de carga (atributo accept).
 */
export interface AceptacionFormularioNoticias {
    principal: string;
    seccion: string;
    galeria: string;
    /** Texto de ayuda con los formatos y el tamaño permitidos */
    formatsLabel: string;
    /**
     * Máximo de bytes entre todas las imágenes nuevas de la noticia (principal, secciones y
     * galería). Opcional: sin él no hay límite.
     */
    maxTotalBytes?: number;
}

/**
 * Props del componente NewsForm
 */
export interface PropsFormularioNoticias {
    /**
     * Título de la pantalla ("Crear noticia" / "Editar noticia")
     */
    heading: string;

    values: ValoresFormularioNoticias;
    errors: ErroresFormularioNoticias;
    options: OpcionesFormularioNoticias;
    accept: AceptacionFormularioNoticias;

    /**
     * Deshabilita las acciones mientras se procesa algo
     * @default false
     */
    disabled?: boolean;

    onTitleChange: (value: string) => void;
    onSlugChange: (value: string) => void;
    onFieldChange: (field: CampoTextoFormularioNoticias, value: string) => void;

    onTagsChange: (etiquetaIds: string[]) => void;

    onMainFileChange: (file: File | null) => void;

    onAddSection: () => void;
    onSectionChange: (sectionId: string, field: CampoSeccionNoticias, value: string) => void;
    onSectionImageChange: (sectionId: string, file: File | null) => void;
    onMoveSection: (sectionId: string, direction: "up" | "down") => void;
    onRemoveSection: (sectionId: string) => void;

    onAddGalleryFiles: (files: File[]) => void;
    onRemoveGalleryFile: (fileId: string) => void;

    /**
     * Videos de YouTube (enlace normalizado + id). Opcionales: si no se envían, no se muestra el
     * campo "¿Es un video? Pega el enlace de YouTube" en ese lugar.
     */
    onMainVideoAdd?: (url: string, youtubeId: string) => void;
    onSectionVideoAdd?: (sectionId: string, url: string, youtubeId: string) => void;
    onAddGalleryVideo?: (url: string, youtubeId: string) => void;

    onCancel: () => void;
    onSaveDraft: () => void;
    onPreview: () => void;
    onPublish: () => void;

    /**
     * false = la imagen o video principal es opcional (badge y texto de la zona de carga).
     * Por defecto true, como en el Figma.
     */
    mainFileRequired?: boolean;
    /** Aviso fijo sobre los botones de acción (p. ej. contenido que aún no se guarda). */
    notice?: React.ReactNode;
    /**
     * false = oculta "Publicar" (usuario sin permiso de publicar o programar).
     * @default true
     */
    canPublish?: boolean;

    className?: string;
}
