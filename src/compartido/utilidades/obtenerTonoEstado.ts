/**
 * Tono visual para estados de registros. El texto siempre acompaña al color,
 * pero el tono permite detectar excepciones (Denegado, Pendiente) sin leer
 * fila por fila.
 */
export type TonoEstado = "success" | "danger" | "warning" | "info" | "neutral";

const TONOS: Record<Exclude<TonoEstado, "neutral">, string[]> = {
    success: [
        "CORRECTO",
        "APROBADO",
        "APROBADA",
        "ACTIVO",
        "ACTIVA",
        "HABILITADO",
        "HABILITADA",
        "RESUELTO",
        "COMPLETADO",
        "COMPLETADA",
        "FINALIZADO",
        "PUBLICADO",
        "EN EJECUCION",
        "DISPONIBLE",
        "OPERATIVO",
        "VIGENTE",
        "ATENDIDA",
        "ATENDIDO",
    ],
    danger: [
        "DENEGADO",
        "DENEGADA",
        "RECHAZADO",
        "RECHAZADA",
        "ERROR",
        "FALLIDO",
        "FALLIDA",
        "BLOQUEADO",
        "BLOQUEADA",
        "CRITICO",
        "CAIDO",
        "DADO DE BAJA",
        "BAJA",
    ],
    warning: [
        "PENDIENTE",
        "EN REVISION",
        "POR REVISAR",
        "EN ESPERA",
        "SIN PRIMERA ATENCION",
        "MANTENIMIENTO",
        "EN MANTENIMIENTO",
        "SUSPENDIDO",
        "SUSPENDIDA",
        "PAUSADO",
    ],
    info: [
        "ASIGNADO",
        "ASIGNADA",
        "EN ATENCION",
        "EN PROCESO",
        "EN CURSO",
        "EN DESARROLLO",
        "PROGRAMADO",
        "PROGRAMADA",
        "APROBADA PENDIENTE CUENTA",
    ],
};

function fn_normalizar(value: string) {
    return value.normalize("NFD").replace(/[̀-ͯ]/g, "").replaceAll("_", " ").trim().toUpperCase();
}

export function fn_obtenerTonoEstado(value: string | null | undefined): TonoEstado {
    if (!value) return "neutral";
    const v_clave = fn_normalizar(value);
    for (const [v_tono, v_lista] of Object.entries(TONOS))
        if (v_lista.includes(v_clave)) return v_tono as TonoEstado;
    return "neutral";
}

/** "EN_REVISION" → "En revision"; conserva textos que ya vienen en minúsculas. */
export function fn_obtenerEtiquetaEstado(value: string | null | undefined) {
    if (!value) return "Sin estado";
    const v_texto = value.replaceAll("_", " ").trim();
    if (v_texto !== v_texto.toUpperCase()) return v_texto;
    const v_inferior = v_texto.toLocaleLowerCase("es-GT");
    return v_inferior.charAt(0).toLocaleUpperCase("es-GT") + v_inferior.slice(1);
}
