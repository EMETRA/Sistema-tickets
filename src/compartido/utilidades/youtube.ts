const ID_VIDEO = /^[A-Za-z0-9_-]{11}$/;

const HOSTS_YOUTUBE = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
const NOCOOKIE_HOSTS = new Set(["youtube-nocookie.com", "www.youtube-nocookie.com"]);
const HOSTS_CORTOS = new Set(["youtu.be", "www.youtu.be"]);

/**
 * Devuelve el id (11 caracteres) de un video normal de YouTube, o null.
 * Acepta:
 *   - youtube.com/watch?v=ID (también m. y www., con otros parámetros como &t=30)
 *   - youtu.be/ID
 *   - youtube.com/embed/ID y youtube-nocookie.com/embed/ID
 * Rechaza Shorts, transmisiones en vivo (/live/), listas sin video, canales y
 * cualquier otro dominio (decisión de COM-03/COM-04, 2026-09-30).
 * Es la misma regla que usa el Portal (portal-emetra, src/helpers/youtube.ts).
 */
export function fn_interpretarIdYoutube(url: string | null | undefined): string | null {
    if (!url) return null;

    let v_interpretado: URL;
    try {
        v_interpretado = new URL(url.trim());
    } catch {
        return null;
    }
    if (v_interpretado.protocol !== "https:" && v_interpretado.protocol !== "http:") return null;

    const v_host = v_interpretado.hostname.toLowerCase();
    const v_segmentos = v_interpretado.pathname.split("/").filter(Boolean);
    let v_id: string | null = null;

    if (HOSTS_CORTOS.has(v_host)) {
        if (v_segmentos.length === 1) v_id = v_segmentos[0];
    } else if (HOSTS_YOUTUBE.has(v_host)) {
        if (v_segmentos.length === 1 && v_segmentos[0] === "watch") {
            v_id = v_interpretado.searchParams.get("v");
        } else if (v_segmentos.length === 2 && v_segmentos[0] === "embed") {
            v_id = v_segmentos[1];
        }
    } else if (NOCOOKIE_HOSTS.has(v_host)) {
        if (v_segmentos.length === 2 && v_segmentos[0] === "embed") v_id = v_segmentos[1];
    }

    return v_id && ID_VIDEO.test(v_id) ? v_id : null;
}

/** URL canónica con la que backend guarda el video: https://www.youtube.com/watch?v=ID */
export function fn_convertirAUrlYoutube(id: string): string {
    return `https://www.youtube.com/watch?v=${id}`;
}
