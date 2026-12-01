import { NextRequest, NextResponse } from "next/server";
import {
    fn_obtenerFalloCms,
    fn_obtenerJsonCms,
    ENCABEZADOS_CMS_PRIVADOS,
} from "@/features/comunicacion/servicios/cms/cliente.server";
export async function GET(request: NextRequest) {
    try {
        const v_datos = await fn_obtenerJsonCms<{ id: number; nombre: string; slug: string }[]>(
            request,
            "/taxonomy/tags",
        );
        return NextResponse.json(
            { data: v_datos.map((t) => ({ ...t, id: String(t.id) })) },
            { headers: ENCABEZADOS_CMS_PRIVADOS },
        );
    } catch (error) {
        return fn_obtenerFalloCms(error);
    }
}
