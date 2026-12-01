import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { fn_encolarIncidentePanel } from "@/compartido/observabilidad/incidentesServidor";
import {
    ErrorCatalogoApps,
    fn_obtenerCatalogoApps,
} from "@/compartido/api/graphql/aplicaciones/obtenerCatalogoApps";
export const dynamic = "force-dynamic";

export async function GET() {
    const v_encabezados = { "Cache-Control": "private, no-store" };
    try {
        return NextResponse.json({ appsCatalog: await fn_obtenerCatalogoApps() }, { headers: v_encabezados });
    } catch (error) {
        const v_estado = error instanceof ErrorCatalogoApps ? error.status : 503;
        const v_referencia =
            v_estado >= 500
                ? await fn_encolarIncidentePanel("AppsCatalog", error, randomUUID())
                : randomUUID();
        console.warn(
            JSON.stringify({
                codigo: "CATALOGO_APLICACIONES_FALLIDO",
                referencia: v_referencia,
                status: v_estado,
            }),
        );
        return NextResponse.json(
            {
                codigo: "CATALOGO_APLICACIONES_FALLIDO",
                referencia: v_referencia,
                message:
                    v_estado === 401
                        ? "Inicia sesión para consultar tus aplicaciones."
                        : "No se pudo cargar el catálogo de aplicaciones. Intenta nuevamente.",
            },
            { status: v_estado, headers: v_encabezados },
        );
    }
}
