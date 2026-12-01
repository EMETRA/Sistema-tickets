import { NextRequest, NextResponse } from "next/server";
import {
    fn_obtenerFalloCms,
    fn_obtenerJsonCms,
    ENCABEZADOS_CMS_PRIVADOS,
    ErrorHttpCms,
} from "@/features/comunicacion/servicios/cms/cliente.server";
import { fn_mapearNoticia, type DtoNoticiasCms } from "@/features/comunicacion/servicios/cms/mapeadores";
export async function GET(request: NextRequest) {
    try {
        const v_parametros = request.nextUrl.searchParams;
        const v_estado = v_parametros.get("estado")?.toLowerCase();
        if (v_estado && !["borrador", "programada", "publicada", "archivada"].includes(v_estado))
            throw new ErrorHttpCms(400, { message: "Estado de noticia inválido" });
        const v_pagina = Number(v_parametros.get("page") || 1),
            v_limite = Number(v_parametros.get("limit") || 20);
        if (
            !Number.isInteger(v_pagina) ||
            v_pagina < 1 ||
            !Number.isInteger(v_limite) ||
            v_limite < 1 ||
            v_limite > 100
        )
            throw new ErrorHttpCms(400, { message: "Paginación inválida" });
        const v_consulta = new URLSearchParams({
            page: String(v_pagina),
            limit: String(v_limite),
            idioma: "es-GT",
        });
        if (v_estado) v_consulta.set("estado", v_estado);
        const v_textoBusqueda = v_parametros.get("busqueda")?.trim();
        if (v_textoBusqueda) v_consulta.set("q", v_textoBusqueda);
        const v_resultado = await fn_obtenerJsonCms<{ items: DtoNoticiasCms[]; total: number }>(
            request,
            `/news?${v_consulta}`,
        );
        if (
            !v_resultado ||
            !Array.isArray(v_resultado.items) ||
            v_resultado.total == null ||
            !Number.isSafeInteger(Number(v_resultado.total)) ||
            Number(v_resultado.total) < 0
        )
            throw new ErrorHttpCms(502, {
                message: "El servicio de noticias devolvió una respuesta no válida",
                codigo: "CMS_RESPUESTA_INVALIDA",
            });
        return NextResponse.json(
            {
                data: v_resultado.items.map(fn_mapearNoticia),
                total: Number(v_resultado.total),
                page: v_pagina,
                limit: v_limite,
            },
            { headers: ENCABEZADOS_CMS_PRIVADOS },
        );
    } catch (error) {
        return fn_obtenerFalloCms(error);
    }
}
