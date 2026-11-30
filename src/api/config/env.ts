/**
 * Configuración del servidor del Panel. La única variable obligatoria es GRAPHQL_ENDPOINT;
 * el resto de valores son constantes del código (ver .env.example).
 */

/** Tiempo máximo de una consulta GraphQL (navegador y rutas del servidor). */
export const GRAPHQL_TIMEOUT_MS = 30_000;

/** Tiempo máximo del proxy /api/graphql hacia api-tickets (cargas de archivos incluidas). */
export const GRAPHQL_PROXY_TIMEOUT_MS = 60_000;

/** El navegador siempre llama al mismo origen; la URL de api-tickets vive en el servidor. */
export function getGraphqlEndpoint(): string {
    if (typeof window !== "undefined") return "/api/graphql";
    const endpoint = process.env.GRAPHQL_ENDPOINT?.trim();
    if (!endpoint) throw new Error("Configurar GRAPHQL_ENDPOINT en el .env del Panel");
    const url = new URL(endpoint);
    if (!["http:", "https:"].includes(url.protocol))
        throw new Error("GRAPHQL_ENDPOINT debe usar HTTP o HTTPS");
    return url.toString();
}
