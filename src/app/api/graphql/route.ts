import { NextRequest } from "next/server";
import { fn_obtenerEndpointGraphql, LIMITE_TIEMPO_PROXY_GRAPHQL_MS } from "@/compartido/api/config/entorno";
import { fn_encolarIncidentePanel } from "@/compartido/observabilidad/incidentesServidor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Conserva JSON y multipart GraphQL sin exponer la dirección interna al navegador. */
export async function POST(request: NextRequest) {
    const v_tipo = request.headers.get("content-type") || "";
    const v_encabezadosPrivados = { "Cache-Control": "private, no-store" };
    if (!/^application\/json(?:;|$)|^multipart\/form-data(?:;|$)/i.test(v_tipo)) {
        return Response.json(
            { errors: [{ message: "Content-Type no permitido" }] },
            { status: 415, headers: v_encabezadosPrivados },
        );
    }
    const v_encabezados = new Headers({ "Content-Type": v_tipo });
    for (const v_nombre of [
        "authorization",
        "apollo-require-preflight",
        "x-ticket-request-id",
        "x-ticket-confirmation",
    ]) {
        const v_valor = request.headers.get(v_nombre);
        if (v_valor) v_encabezados.set(v_nombre, v_valor);
    }
    try {
        const v_endpoint = fn_obtenerEndpointGraphql();
        if (v_endpoint === request.url) throw new Error("GRAPHQL_ENDPOINT apunta al propio proxy");
        const v_respuesta = await fetch(v_endpoint, {
            method: "POST",
            headers: v_encabezados,
            body: request.body,
            duplex: "half",
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(LIMITE_TIEMPO_PROXY_GRAPHQL_MS),
        } as RequestInit & { duplex: "half" });
        if (v_respuesta.status >= 500) {
            const v_cuerpo = await v_respuesta
                .clone()
                .json()
                .catch(() => ({}));
            await fn_encolarIncidentePanel("GraphQL.Proxy", {
                response: { status: v_respuesta.status, errors: v_cuerpo.errors },
            });
        }
        return new Response(v_respuesta.body, {
            status: v_respuesta.status,
            headers: {
                ...v_encabezadosPrivados,
                "Content-Type": v_respuesta.headers.get("content-type") || "application/json",
            },
        });
    } catch (error) {
        const v_referencia = await fn_encolarIncidentePanel("GraphQL.Proxy", error);
        const v_esLimiteTiempo =
            error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name);
        return Response.json(
            {
                errors: [
                    {
                        message: v_esLimiteTiempo
                            ? "La API tardó demasiado en responder"
                            : "No se pudo contactar api-tickets",
                        extensions: {
                            code: v_esLimiteTiempo ? "GATEWAY_TIMEOUT" : "BAD_GATEWAY",
                            referencia: v_referencia,
                        },
                    },
                ],
            },
            { status: v_esLimiteTiempo ? 504 : 502, headers: v_encabezadosPrivados },
        );
    }
}
