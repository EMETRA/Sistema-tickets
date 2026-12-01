import { NextRequest, NextResponse } from "next/server";
import {
    fn_obtenerFalloCms,
    fn_obtenerJsonCms,
    fn_obtenerNoticiaId,
    ENCABEZADOS_CMS_PRIVADOS,
} from "@/features/comunicacion/servicios/cms/cliente.server";
import {
    fn_mapearCategoria,
    fn_mapearDetalle,
    type DtoNoticiasCms,
    type DtoCategoriaCms,
} from "@/features/comunicacion/servicios/cms/mapeadores";
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const v_id = fn_obtenerNoticiaId((await params).id);
        const v_noticia = await fn_obtenerJsonCms<DtoNoticiasCms>(request, `/news/${v_id}`);
        const v_categorias = await fn_obtenerJsonCms<DtoCategoriaCms[]>(request, "/taxonomy/categories");
        return NextResponse.json(
            { data: fn_mapearDetalle(v_noticia, v_categorias.map(fn_mapearCategoria)) },
            { headers: ENCABEZADOS_CMS_PRIVADOS },
        );
    } catch (error) {
        return fn_obtenerFalloCms(error);
    }
}
