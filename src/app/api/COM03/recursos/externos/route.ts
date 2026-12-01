import { NextRequest, NextResponse } from "next/server";
import {
    fn_obtenerFalloCms,
    fn_obtenerJsonCms,
    ErrorHttpCms,
    ENCABEZADOS_CMS_PRIVADOS,
} from "@/features/comunicacion/servicios/cms/cliente.server";
export async function POST(request: NextRequest) {
    try {
        if (!request.headers.get("content-type")?.startsWith("application/json"))
            throw new ErrorHttpCms(415, { message: "Enviar el video como JSON" });
        return NextResponse.json(await fn_obtenerJsonCms(request, "/resources/externos", "POST"), {
            headers: ENCABEZADOS_CMS_PRIVADOS,
        });
    } catch (error) {
        return fn_obtenerFalloCms(error);
    }
}
