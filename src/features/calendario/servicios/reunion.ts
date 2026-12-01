/**
 * Reuniones virtuales: el API guarda el enlace en «lugar» (texto libre), así
 * que la modalidad se deduce del contenido sin cambiar el esquema.
 */
const URL_RE = /https?:\/\/[^\s<>"']+/i;

export function fn_obtenerEnlaceReunion(lugar: unknown): string | null {
    const v_coincidencia = String(lugar ?? "").match(URL_RE);
    if (!v_coincidencia) return null;
    try {
        const v_url = new URL(v_coincidencia[0].replace(/[),.;]+$/, ""));
        return v_url.protocol === "https:" || v_url.protocol === "http:" ? v_url.toString() : null;
    } catch {
        return null;
    }
}

const PROVEEDORES: [RegExp, string][] = [
    [/teams\.(microsoft|live)\.com/i, "Microsoft Teams"],
    [/meet\.google\.com/i, "Google Meet"],
    [/zoom\.(us|com)/i, "Zoom"],
    [/webex\.com/i, "Webex"],
    [/meet\.jit\.si/i, "Jitsi"],
];

export function fn_obtenerProveedorReunion(link: string) {
    return PROVEEDORES.find(([re]) => re.test(link))?.[1] || "Videollamada";
}

/** Texto del lugar sin el enlace (p. ej. «Sala de juntas» en una reunión híbrida). */
export function fn_obtenerLugarReunion(lugar: unknown) {
    return String(lugar ?? "")
        .replace(URL_RE, "")
        .replace(/[\s·|,-]+$/g, "")
        .replace(/^[\s·|,-]+/g, "")
        .trim();
}

export function fn_esUrlReunionValida(value: string) {
    try {
        const v_url = new URL(value.trim());
        return v_url.protocol === "https:" && !!v_url.hostname.includes(".");
    } catch {
        return false;
    }
}
