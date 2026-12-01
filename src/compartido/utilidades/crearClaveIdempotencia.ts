/**
 * Genera un identificador único (UUID v4) para marcar un intento de envío.
 * El backend puede usarlo para descartar envíos repetidos del mismo intento.
 *
 * crypto.randomUUID solo existe en contextos seguros (HTTPS o localhost);
 * si no está disponible se arma el UUID con crypto.getRandomValues.
 */
export function fn_crearClaveIdempotencia(): string {
    if (typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    const v_bytes = crypto.getRandomValues(new Uint8Array(16));
    v_bytes[6] = (v_bytes[6] & 0x0f) | 0x40; // versión 4
    v_bytes[8] = (v_bytes[8] & 0x3f) | 0x80; // variante RFC 4122
    const v_hex = Array.from(v_bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${v_hex.slice(0, 8)}-${v_hex.slice(8, 12)}-${v_hex.slice(12, 16)}-${v_hex.slice(16, 20)}-${v_hex.slice(20)}`;
}
