/**
 * Descarga un archivo desde una cadena base64 en el navegador.
 *
 * @param base64 - Contenido codificado en base64
 * @param filename - Nombre del archivo que se descargará
 * @param mimeType - Tipo MIME del archivo
 */
export function fn_descargarArchivoBase64(base64: string, filename: string, mimeType: string): void {
    if (!base64) {
        throw new Error("El contenido base64 es requerido para descargar el archivo.");
    }

    if (!filename) {
        throw new Error("El nombre de archivo es requerido para descargar el archivo.");
    }

    const v_textoBinario = atob(base64);
    const v_bufer = new Uint8Array(v_textoBinario.length);

    for (let v_i = 0; v_i < v_textoBinario.length; v_i += 1) {
        v_bufer[v_i] = v_textoBinario.charCodeAt(v_i);
    }

    const v_blob = new Blob([v_bufer], { type: mimeType });
    const v_url = URL.createObjectURL(v_blob);
    const v_enlace = document.createElement("a");

    v_enlace.href = v_url;
    v_enlace.download = filename;
    document.body.appendChild(v_enlace);
    v_enlace.click();
    document.body.removeChild(v_enlace);

    URL.revokeObjectURL(v_url);
}
