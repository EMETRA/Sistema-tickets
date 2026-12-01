import { NextRequest, NextResponse } from "next/server";
import {
    fn_obtenerFalloCms,
    fn_obtenerJsonCms,
    ENCABEZADOS_CMS_PRIVADOS,
} from "@/features/comunicacion/servicios/cms/client.server";
import { fn_mapearCategoria, type DtoCategoriaCms } from "@/features/comunicacion/servicios/cms/mappers";
export async function GET(request: NextRequest) {
    try {
        const v_datos = await fn_obtenerJsonCms<DtoCategoriaCms[]>(request, "/taxonomy/categories");
        return NextResponse.json(
            { data: v_datos.map(fn_mapearCategoria) },
            { headers: ENCABEZADOS_CMS_PRIVADOS },
        );
    } catch (error) {
        return fn_obtenerFalloCms(error);
    }
}
