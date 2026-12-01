/**
 * Configuración del servidor del Panel. La única variable obligatoria es GRAPHQL_ENDPOINT;
 * el resto de valores son constantes del código (ver .env.example).
 */

/** Tiempo máximo de una consulta GraphQL (navegador y rutas del servidor). */
export const LIMITE_TIEMPO_GRAPHQL_MS = 30_000;

/** Tiempo máximo del proxy /api/graphql hacia api-tickets (cargas de archivos incluidas). */
export const LIMITE_TIEMPO_PROXY_GRAPHQL_MS = 60_000;

/** El navegador siempre llama al mismo origen; la URL de api-tickets vive en el servidor. */
export function fn_obtenerEndpointGraphql(): string {
    if (typeof window !== "undefined") return "/api/graphql";
    const v_endpoint = process.env.GRAPHQL_ENDPOINT?.trim();
    if (!v_endpoint) throw new Error("Configurar GRAPHQL_ENDPOINT en el .env del Panel");
    const v_url = new URL(v_endpoint);
    if (!["http:", "https:"].includes(v_url.protocol))
        throw new Error("GRAPHQL_ENDPOINT debe usar HTTP o HTTPS");
    return v_url.toString();
}
