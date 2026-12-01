import { NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { fn_obtenerEstadoErrorGraphql } from "@/compartido/api/graphql/errorServidor";
import { CONSULTA_OBTENER_PERMISOS_NOTICIAS } from "@/features/comunicacion/servicios/graphql/COM03/obtenerPermisos";
import { type RespuestaObtenerPermisosNoticias } from "@/features/comunicacion/servicios/graphql/COM03/tipos";
export async function GET() {
    const v_encabezados = { "Cache-Control": "private, no-store" };
    try {
        const v_respuesta = await fn_solicitarGraphql<RespuestaObtenerPermisosNoticias>(
            CONSULTA_OBTENER_PERMISOS_NOTICIAS,
        );
        return NextResponse.json({ data: v_respuesta.usuario?.permisos ?? [] }, { headers: v_encabezados });
    } catch (error) {
        const v_estado = fn_obtenerEstadoErrorGraphql(error);
        return NextResponse.json(
            {
                message:
                    v_estado === 401
                        ? "Sesión expirada o credenciales inválidas"
                        : "No se pudieron consultar los permisos de noticias",
            },
            { status: v_estado, headers: v_encabezados },
        );
    }
}
