import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { fn_obtenerEndpointGraphql } from "@/compartido/api/config/entorno";
import {
    CODIGOS_ARCHIVO,
    fn_obtenerReferenciaArchivo,
} from "@/features/juzgado/servicios/graphql/juzgadoArchivo";
import { fn_encolarIncidentePanel } from "@/compartido/observabilidad/incidentesServidor";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const ENCABEZADOS_PRIVADOS = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
};
async function fn_obtenerProxy(
    request: NextRequest,
    params: Promise<{ path: string[] }>,
    method: "GET" | "POST",
) {
    const { path: v_segmentos } = await params;
    const v_ruta = v_segmentos.join("/");
    const v_esPermitido =
        method === "GET"
            ? /^(evidencias|documentos)\/[1-9]\d{0,18}$/.test(v_ruta)
            : /^resoluciones\/[1-9]\d{0,18}\/documento\/generar$/.test(v_ruta);
    if (!v_esPermitido)
        return Response.json({ error: "Ruta no disponible" }, { status: 404, headers: ENCABEZADOS_PRIVADOS });
    const v_autorizacion = request.headers.get("authorization");
    if (!v_autorizacion?.match(/^Bearer\s+\S+$/i))
        return Response.json({ error: "Sesión requerida" }, { status: 401, headers: ENCABEZADOS_PRIVADOS });
    const fn_obtenerFallo = async (status: number, codigo: string, backendRef?: unknown, cause?: unknown) => {
        const v_origen = fn_obtenerReferenciaArchivo(backendRef);
        const v_referencia =
            v_origen ||
            (status >= 500
                ? await fn_encolarIncidentePanel(
                      `JUZ01.${method}.${v_segmentos[0]}`,
                      cause || {
                          response: { status, errors: [{ extensions: { code: "SERVICE_UNAVAILABLE" } }] },
                      },
                  )
                : randomUUID());
        console.error(
            JSON.stringify({
                evento: "PANEL_ARCHIVO_ERROR",
                recurso: v_segmentos[0],
                metodo: method,
                http: status,
                codigo,
                referencia: v_referencia,
            }),
        );
        return Response.json(
            {
                error: "No fue posible recuperar el archivo del servicio",
                codigo,
                referencia: v_referencia,
            },
            { status, headers: ENCABEZADOS_PRIVADOS },
        );
    };
    try {
        const v_endpoint = new URL(fn_obtenerEndpointGraphql());
        if (!/\/graphql\/?$/.test(v_endpoint.pathname) || v_endpoint.username || v_endpoint.password)
            throw new Error("Endpoint inválido");
        v_endpoint.pathname = v_endpoint.pathname.replace(/\/graphql\/?$/, "/vivi/juzgado/" + v_ruta);
        v_endpoint.search = "";
        v_endpoint.hash = "";
        if (v_endpoint.origin === request.nextUrl.origin) throw new Error("La API apunta al Panel");
        const v_respuesta = await fetch(v_endpoint, {
            method,
            headers: {
                Authorization: v_autorizacion,
                ...Object.fromEntries(
                    ["x-ticket-request-id", "x-ticket-confirmation"]
                        .map((name) => [name, request.headers.get(name)])
                        .filter(([, value]) => value),
                ),
            } as Record<string, string>,
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(60000),
        });
        if (!v_respuesta.ok) {
            const v_crudo = await v_respuesta.json().catch(() => null);
            const v_cuerpo = v_crudo && typeof v_crudo === "object" ? v_crudo : {};
            return fn_obtenerFallo(
                v_respuesta.status,
                (CODIGOS_ARCHIVO as readonly string[]).includes(v_cuerpo.codigo)
                    ? v_cuerpo.codigo
                    : "ARCHIVO_HTTP_ERROR",
                v_cuerpo.referencia,
            );
        }
        const v_tipo = v_respuesta.headers.get("content-type") || "";
        if (method === "POST" && !/^application\/json(?:;|$)/i.test(v_tipo)) {
            await v_respuesta.body?.cancel();
            return fn_obtenerFallo(502, "ARCHIVO_RESPUESTA_INVALIDA");
        }
        if (
            method === "GET" &&
            !/^(image\/(jpeg|png)|video\/mp4|application\/(pdf|octet-stream))(;|$)/i.test(v_tipo)
        ) {
            await v_respuesta.body?.cancel();
            return fn_obtenerFallo(502, "ARCHIVO_RESPUESTA_INVALIDA");
        }
        const v_encabezados = new Headers(ENCABEZADOS_PRIVADOS);
        for (const v_nombre of ["content-type", "content-disposition", "content-length"]) {
            const v_valor = v_respuesta.headers.get(v_nombre);
            if (v_valor) v_encabezados.set(v_nombre, v_valor);
        }
        return new Response(v_respuesta.body, { status: v_respuesta.status, headers: v_encabezados });
    } catch (error) {
        const v_e = error as { name?: string; cause?: { code?: string } };
        const v_codigo = v_e.cause?.code;
        return fn_obtenerFallo(
            v_e.name === "TimeoutError" ? 504 : 502,
            v_codigo &&
                ["ENOTFOUND", "ECONNREFUSED", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT"].includes(v_codigo)
                ? v_codigo
                : "ARCHIVO_SERVICIO_NO_DISPONIBLE",
            undefined,
            error,
        );
    }
}
export function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    return fn_obtenerProxy(request, params, "GET");
}
export function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    return fn_obtenerProxy(request, params, "POST");
}
