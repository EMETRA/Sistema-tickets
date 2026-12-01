import { VisibilidadNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";
import type { OpcionSelector } from "@/components/atoms/Selector/tipos";
import type { AceptacionFormularioNoticias } from "@/features/comunicacion/componentes/FormularioNoticias";

/**
 * Visibilidad según TB_NOTICIA.VISIBILIDAD.
 */
export const OPCIONES_VISIBILIDAD: OpcionSelector[] = [
    { value: VisibilidadNoticia.PUBLICA, label: "Pública" },
    { value: VisibilidadNoticia.PRIVADA, label: "Privada" },
];

/**
 * TODO [COM03-BACKEND]: el modelo solo indica el valor por defecto (es-GT).
 * Confirmar si hay otros idiomas o si el campo es fijo.
 */
export const OPCIONES_IDIOMA: OpcionSelector[] = [{ value: "es-GT", label: "Español" }];

/** Opción vacía de Subcategoría (la categoría no tiene hijas o no se elige ninguna) */
export const OPCION_SIN_SUBCATEGORIA: OpcionSelector = { value: "", label: "— Sin subcategoría —" };

/** Colores de los chips de etiquetas */
export const COLORES_CHIP_ETIQUETA = {
    color: "#1700A5",
    backgroundColor: "#92B9FF40",
};

/**
 * Valores por defecto del formulario en modo creación.
 * TODO [COM03-BACKEND]: confirmar el autor sugerido por defecto.
 */
export const PREDETERMINADOS_FORMULARIO_NOTICIAS = {
    autor: "Comunicación EMETRA",
    idioma: "es-GT",
    visibilidad: VisibilidadNoticia.PUBLICA,
};

/**
 * Formatos de archivo permitidos: imágenes JPG, PNG o GIF.
 * Ya no se suben videos MP4 (decisión 2026-09-30, indicada por Feyser): los videos son enlaces de
 * YouTube en el recurso principal, las secciones y la galería (YouTubeLinkField).
 * Se listan MIME y extensión porque algunos sistemas no informan el MIME al arrastrar archivos.
 */
const TIPOS_IMAGEN_ACEPTADOS = "image/jpeg,image/png,image/gif,.jpg,.jpeg,.png,.gif";

/**
 * Límite de 20 MB entre todas las imágenes de la noticia (principal, secciones y galería),
 * decisión del usuario 2026-09-30. Los videos de YouTube no cuentan (son enlaces).
 * TODO [COM03-BACKEND]: las imágenes ya guardadas no traen tamaño, así que al editar solo se
 * cuentan las nuevas; backend también debe validar el límite.
 */
export const BYTES_MAX_IMAGENES_NOTICIAS = 20 * 1024 * 1024;

export const TIPOS_ACEPTADOS_FORMULARIO_NOTICIAS: AceptacionFormularioNoticias = {
    principal: TIPOS_IMAGEN_ACEPTADOS,
    seccion: TIPOS_IMAGEN_ACEPTADOS,
    galeria: TIPOS_IMAGEN_ACEPTADOS,
    formatsLabel: "Formatos: JPG, PNG o GIF. Máximo 20 MB entre todas las imágenes de la noticia.",
    maxTotalBytes: BYTES_MAX_IMAGENES_NOTICIAS,
};
