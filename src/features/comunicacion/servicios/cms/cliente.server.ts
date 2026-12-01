import "server-only";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { fn_obtenerEndpointGraphql } from "@/compartido/api/config/entorno";

export class ErrorHttpCms extends Error {
    constructor(
        public readonly status: number,
        public readonly payload: Record<string, unknown>,
    ) {
        super(typeof payload.message === "string" ? payload.message : `Servicio de noticias: HTTP ${status}`);
    }
}
export const ENCABEZADOS_CMS_PRIVADOS = { "Cache-Control": "private, no-store" };
export function fn_obtenerUrlBaseCms(): string {
    try {
        const v_url = new URL(fn_obtenerEndpointGraphql());
        if (!/\/graphql\/?$/.test(v_url.pathname) || v_url.username || v_url.password)
            throw new Error("Endpoint inválido");
        v_url.pathname = v_url.pathname.replace(/\/graphql\/?$/, "");
        v_url.search = "";
        v_url.hash = "";
        return v_url.toString().replace(/\/+$/, "");
    } catch {
        throw new ErrorHttpCms(503, {
            message: "Configurar GRAPHQL_ENDPOINT de api-tickets en el servidor del Panel",
        });
    }
}
/** Las lecturas y recursos usan el Bearer del usuario. El Panel no utiliza la clave interna. */
export async function fn_consultarCms(request: NextRequest, path: string, method = "GET"): Promise<Response> {
    const v_portador = request.headers.get("authorization");
    if (!v_portador || !/^Bearer\s+\S+/i.test(v_portador))
        throw new ErrorHttpCms(401, { message: "Token Bearer requerido" });
    const v_encabezados = new Headers({
        authorization: v_portador,
        accept: "application/json",
    });
    const v_tipo = request.headers.get("content-type");
    if (method !== "GET" && v_tipo) v_encabezados.set("content-type", v_tipo);
    let v_respuesta: Response;
    try {
        v_respuesta = await fetch(`${fn_obtenerUrlBaseCms()}${path}`, {
            method,
            headers: v_encabezados,
            cache: "no-store",
            redirect: "error",
            ...(method !== "GET" ? { body: request.body, duplex: "half" } : {}),
            signal: AbortSignal.timeout(60000),
        } as RequestInit & { duplex?: "half" });
    } catch (error) {
        const v_e = error as { name?: string; cause?: { code?: string } };
        const v_codigoCausa = v_e.cause?.code;
        throw new ErrorHttpCms(v_e.name === "TimeoutError" ? 504 : 502, {
            message: "No se pudo contactar el servicio de noticias",
            codigo:
                v_codigoCausa &&
                ["ENOTFOUND", "ECONNREFUSED", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT"].includes(v_codigoCausa)
                    ? v_codigoCausa
                    : "CMS_CONEXION_FALLIDA",
        });
    }
    if (!v_respuesta.ok)
        throw new ErrorHttpCms(
            v_respuesta.status,
            (await v_respuesta.json().catch(() => ({}))) as Record<string, unknown>,
        );
    return v_respuesta;
}
export async function fn_obtenerJsonCms<T>(request: NextRequest, path: string, method = "GET"): Promise<T> {
    const v_respuesta = await fn_consultarCms(request, path, method);
    try {
        return (await v_respuesta.json()) as T;
    } catch {
        throw new ErrorHttpCms(502, {
            message: "El servicio de noticias devolvió una respuesta no válida",
            codigo: "CMS_RESPUESTA_INVALIDA",
        });
    }
}
export function fn_obtenerFalloCms(error: unknown): NextResponse {
    const v_estado = error instanceof ErrorHttpCms ? error.status : 502;
    const v_carga =
        error instanceof ErrorHttpCms ? error.payload : { message: "No se pudo contactar api-tickets" };
    const v_referencia = randomUUID();
    const v_codigo =
        typeof v_carga.codigo === "string" && /^[A-Z_]{1,60}$/.test(v_carga.codigo)
            ? v_carga.codigo
            : "CMS_HTTP_ERROR";
    console.error(
        JSON.stringify({
            evento: "PANEL_NOTICIAS_ERROR",
            http: v_estado,
            codigo: v_codigo,
            referencia: v_referencia,
        }),
    );
    return NextResponse.json(
        {
            ...(v_estado === 500 ? { message: "No se pudo completar la operación de noticias" } : v_carga),
            referencia: v_referencia,
        },
        { status: v_estado, headers: ENCABEZADOS_CMS_PRIVADOS },
    );
}
export function fn_obtenerNoticiaId(id: string): string {
    if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647)
        throw new ErrorHttpCms(400, { message: "ID de noticia inválido" });
    return id;
}
