import { fn_encolarIncidentePanel } from "@/compartido/observabilidad/incidentesServidor";
import { NextRequest } from "next/server";
import { fn_obtenerEndpointGraphql } from "@/compartido/api/config/entorno";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function fn_obtenerProxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
    if (process.env.TICKETS_PLATFORM_ENABLED !== "true")
        return Response.json(
            {
                codigo: "FEATURE_DISABLED",
                message: "Los módulos nuevos de Tickets todavía no están habilitados.",
            },
            { status: 503, headers: { "Cache-Control": "private, no-store" } },
        );
    const { path: v_ruta } = await context.params;
    if (
        ![
            "bootstrap",
            "catalog",
            "search",
            "people",
            "access-options",
            "network",
            "records",
            "confirmations",
            "rbac",
            "requests",
            "audit",
            "metrics",
            "monitor",
            "repositories",
            "sources",
            "objects",
            "tickets",
            "files",
            "organization",
            "client-errors",
            "module-access",
            "inventory",
            "boletas",
            "vivi-reports",
            "apprem-soporte",
            "worker-notifications",
            "vivi-pmt",
            "cct",
            "transit-reprints",
            "hr",
        ].includes(v_ruta[0])
    )
        return Response.json({ message: "Ruta no disponible" }, { status: 404 });
    if (v_ruta.length > 6 || v_ruta.some((x) => !/^[-a-zA-Z0-9]+$/.test(x)))
        return Response.json({ message: "Ruta inválida" }, { status: 400 });
    if (
        v_ruta[0] === "worker-notifications" &&
        (request.method !== "GET" ||
            v_ruta.length !== 2 ||
            !["summary", "results", "pending", "fine"].includes(v_ruta[1]))
    )
        return Response.json({ message: "Ruta no disponible" }, { status: 404 });
    const v_autorizacion = request.headers.get("authorization");
    if (!v_autorizacion || !/^Bearer \S+$/.test(v_autorizacion))
        return Response.json({ message: "Inicia sesión para continuar." }, { status: 401 });
    const v_endpoint = new URL(fn_obtenerEndpointGraphql());
    v_endpoint.pathname = v_endpoint.pathname.replace(/\/graphql\/?$/, "") + "/platform/" + v_ruta.join("/");
    v_endpoint.search = request.nextUrl.search;
    const v_encabezados = new Headers({ Authorization: v_autorizacion });
    const v_confirmacion = request.headers.get("x-ticket-confirmation");
    if (v_confirmacion) v_encabezados.set("x-ticket-confirmation", v_confirmacion);
    const v_mime = request.headers.get("content-type") || "";
    let v_cuerpo: BodyInit | undefined;
    try {
        if (!["GET", "HEAD"].includes(request.method)) {
            if (v_mime.includes("multipart/form-data")) {
                if (!/^records\/[-a-z]+\/[-a-f0-9]{36}\/files$/.test(v_ruta.join("/")))
                    return Response.json({ message: "Subida no permitida" }, { status: 400 });
                if (Number(request.headers.get("content-length") || 0) > 21 * 1024 * 1024)
                    return Response.json({ message: "El archivo es demasiado grande." }, { status: 413 });
                const v_formulario = await request.formData(),
                    v_archivo = v_formulario.get("file"),
                    v_comando = v_formulario.get("command");
                if (
                    !(v_archivo instanceof File) ||
                    v_archivo.size > 20 * 1024 * 1024 ||
                    typeof v_comando !== "string" ||
                    v_comando.length > 5000
                )
                    return Response.json({ message: "Archivo inválido." }, { status: 400 });
                v_cuerpo = v_formulario;
            } else {
                const v_lector = request.body?.getReader();
                const v_fragmentos: Uint8Array[] = [];
                let v_tamano = 0;
                if (v_lector)
                    for (;;) {
                        const v_parte = await v_lector.read();
                        if (v_parte.done) break;
                        v_tamano += v_parte.value.byteLength;
                        if (v_tamano > 60000) {
                            await v_lector.cancel();
                            return Response.json(
                                {
                                    message: "La solicitud es demasiado grande.",
                                },
                                { status: 413 },
                            );
                        }
                        v_fragmentos.push(v_parte.value);
                    }
                v_cuerpo = Buffer.concat(v_fragmentos);
                v_encabezados.set("Content-Type", "application/json");
            }
        }
        const v_origen = await fetch(v_endpoint, {
            method: request.method,
            headers: v_encabezados,
            body: v_cuerpo,
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(40000),
        });
        const v_encabezadosResultado = new Headers({
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        });
        for (const v_clave of ["content-type", "content-disposition"]) {
            const v_valor = v_origen.headers.get(v_clave);
            if (v_valor) v_encabezadosResultado.set(v_clave, v_valor);
        }
        return new Response(v_origen.body, {
            status: v_origen.status,
            headers: v_encabezadosResultado,
        });
    } catch (error) {
        const v_referencia =
            v_ruta[0] === "client-errors"
                ? undefined
                : await fn_encolarIncidentePanel("Platform." + v_ruta[0], error);
        return Response.json(
            {
                message: "No se pudo comunicar con Tickets. Conserva los datos y reintenta.",
                referencia: v_referencia,
            },
            { status: 503, headers: { "Cache-Control": "no-store" } },
        );
    }
}
export {
    fn_obtenerProxy as GET,
    fn_obtenerProxy as POST,
    fn_obtenerProxy as PATCH,
    fn_obtenerProxy as PUT,
    fn_obtenerProxy as DELETE,
};
