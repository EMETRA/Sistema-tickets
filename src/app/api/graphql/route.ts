import { NextRequest } from "next/server";
import { getGraphqlEndpoint, GRAPHQL_PROXY_TIMEOUT_MS } from "@/compartido/api/config/env";
import { queuePanelIncident } from "@/compartido/observabilidad/server-incidents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Conserva JSON y multipart GraphQL sin exponer la dirección interna al navegador. */
export async function POST(request: NextRequest) {
    const type = request.headers.get("content-type") || "";
    const privateHeaders = { "Cache-Control": "private, no-store" };
    if (!/^application\/json(?:;|$)|^multipart\/form-data(?:;|$)/i.test(type)) {
        return Response.json(
            { errors: [{ message: "Content-Type no permitido" }] },
            { status: 415, headers: privateHeaders },
        );
    }
    const headers = new Headers({ "Content-Type": type });
    for (const name of [
        "authorization",
        "apollo-require-preflight",
        "x-ticket-request-id",
        "x-ticket-confirmation",
    ]) {
        const value = request.headers.get(name);
        if (value) headers.set(name, value);
    }
    try {
        const endpoint = getGraphqlEndpoint();
        if (endpoint === request.url) throw new Error("GRAPHQL_ENDPOINT apunta al propio proxy");
        const response = await fetch(endpoint, {
            method: "POST",
            headers,
            body: request.body,
            duplex: "half",
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(GRAPHQL_PROXY_TIMEOUT_MS),
        } as RequestInit & { duplex: "half" });
        if (response.status >= 500) {
            const body = await response
                .clone()
                .json()
                .catch(() => ({}));
            await queuePanelIncident("GraphQL.Proxy", {
                response: { status: response.status, errors: body.errors },
            });
        }
        return new Response(response.body, {
            status: response.status,
            headers: {
                ...privateHeaders,
                "Content-Type": response.headers.get("content-type") || "application/json",
            },
        });
    } catch (error) {
        const referencia = await queuePanelIncident("GraphQL.Proxy", error);
        const timeout = error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name);
        return Response.json(
            {
                errors: [
                    {
                        message: timeout
                            ? "La API tardó demasiado en responder"
                            : "No se pudo contactar api-tickets",
                        extensions: { code: timeout ? "GATEWAY_TIMEOUT" : "BAD_GATEWAY", referencia },
                    },
                ],
            },
            { status: timeout ? 504 : 502, headers: privateHeaders },
        );
    }
}
