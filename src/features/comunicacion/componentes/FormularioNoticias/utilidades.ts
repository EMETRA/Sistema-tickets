import type { ArchivoFormularioNoticias, ValoresFormularioNoticias } from "./tipos";

const MB = 1024 * 1024;

/** "20 MB" para límites enteros; si no, como formatFileSize. */
const fn_formatearLimite = (bytes: number) =>
    bytes % MB === 0 ? `${bytes / MB} MB` : fn_formatearTamanoArchivo(bytes);

/**
 * Bytes de las imágenes nuevas (con archivo) del formulario: principal, secciones y galería.
 * Las guardadas no traen tamaño y los videos de YouTube no cuentan.
 * `excluir` = recurso que se va a reemplazar (no se suma).
 */
export function fn_obtenerBytesImagenesNuevas(
    values: Pick<ValoresFormularioNoticias, "archivoPrincipal" | "secciones" | "galeria">,
    excluir?: ArchivoFormularioNoticias | null,
): number {
    const v_recursos = [values.archivoPrincipal, ...values.secciones.map((s) => s.imagen), ...values.galeria];
    return v_recursos.reduce(
        (total, recurso) => (recurso?.file && recurso !== excluir ? total + recurso.file.size : total),
        0,
    );
}

/**
 * Separa, en orden, los archivos que caben en el límite de los que lo superarían.
 * Sin `maxBytes`, todos caben.
 */
export function fn_ajustarArchivosEnLimite(
    files: File[],
    usedBytes: number,
    maxBytes?: number,
): { fitting: File[]; tooLarge: File[] } {
    if (maxBytes === undefined) return { fitting: files, tooLarge: [] };
    let v_usado = usedBytes;
    const v_ajustado: File[] = [];
    const v_demasiadoGrande: File[] = [];
    files.forEach((file) => {
        if (v_usado + file.size <= maxBytes) {
            v_ajustado.push(file);
            v_usado += file.size;
        } else {
            v_demasiadoGrande.push(file);
        }
    });
    return { fitting: v_ajustado, tooLarge: v_demasiadoGrande };
}

/**
 * Mensaje cuando una o más imágenes no caben en el límite total.
 * TODO [COM03-FLUJO]: texto propuesto (no está en el Figma); lo valida el usuario (diseño).
 */
export function fn_obtenerMensajeLimiteTamano(tooLarge: File[], usedBytes: number, maxBytes: number): string {
    const v_restante = maxBytes - usedBytes;
    const v_quien =
        tooLarge.length === 1 ? `"${tooLarge[0].name}" supera` : `${tooLarge.length} imágenes superan`;
    const v_disponible =
        v_restante > 0
            ? `Quedan ${fn_formatearTamanoArchivo(v_restante)} disponibles.`
            : "Ya no queda espacio: quita alguna imagen para agregar otra.";
    return `${v_quien} el límite de ${fn_formatearLimite(maxBytes)} entre todas las imágenes de la noticia. ${v_disponible}`;
}

/**
 * Formatea un tamaño en bytes: "8.4 MB", "512 KB".
 */
export function fn_formatearTamanoArchivo(bytes: number): string {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${bytes} B`;
}

/**
 * Texto secundario de un archivo del formulario:
 * - nuevo: "8.4 MB"
 * - guardado en backend: "Cargado" (los recursos guardados no incluyen tamaño)
 * - video de YouTube: "www.youtube.com/watch?v=ID"
 */
export function fn_obtenerDescripcionArchivo(file: ArchivoFormularioNoticias): string {
    // Video de YouTube: se muestra el enlace (sin https://).
    if (file.youtubeId) return (file.url ?? "").replace(/^https?:\/\//, "");
    const v_partes: string[] = [];
    if (file.sizeBytes !== null) v_partes.push(fn_formatearTamanoArchivo(file.sizeBytes));
    if (!file.file) v_partes.push("Cargado");
    return v_partes.join(" · ");
}

/**
 * Separa los archivos que cumplen el patrón `accept` (p. ej. "image/*,video/*").
 * El input nativo filtra al seleccionar, pero no al arrastrar; por eso se valida aquí.
 */
export function fn_filtrarArchivosAceptados(
    files: File[],
    accept: string,
): { accepted: File[]; rejected: string[] } {
    const v_patrones = accept
        .split(",")
        .map((pattern) => pattern.trim().toLowerCase())
        .filter(Boolean);
    const v_aceptado: File[] = [];
    const v_rechazado: string[] = [];

    files.forEach((file) => {
        const v_tipo = file.type.toLowerCase();
        const v_nombre = file.name.toLowerCase();
        const v_esAceptado =
            v_patrones.length === 0 ||
            v_patrones.some((pattern) => {
                if (pattern.endsWith("/*")) return v_tipo.startsWith(pattern.slice(0, -1));
                if (pattern.startsWith(".")) return v_nombre.endsWith(pattern);
                return v_tipo === pattern;
            });

        if (v_esAceptado) v_aceptado.push(file);
        else v_rechazado.push(file.name);
    });

    return { accepted: v_aceptado, rejected: v_rechazado };
}
