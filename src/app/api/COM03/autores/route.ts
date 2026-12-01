import { NextRequest, NextResponse } from "next/server";
import {
    fn_obtenerFalloCms,
    fn_obtenerJsonCms,
    ENCABEZADOS_CMS_PRIVADOS,
} from "@/features/comunicacion/servicios/cms/cliente.server";
export async function GET(request: NextRequest) {
    try {
        return NextResponse.json(
            { data: await fn_obtenerJsonCms(request, "/authors") },
            { headers: ENCABEZADOS_CMS_PRIVADOS },
        );
    } catch (error) {
        return fn_obtenerFalloCms(error);
    }
}
