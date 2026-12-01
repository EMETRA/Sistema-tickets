import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
import { NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_APLICACIONES } from "@/features/accesos/servicios/graphql/MOD06/obtenerFuncionesPorUsuarioAplicaciones";
import type { RespuestaObtenerFuncionesPorUsuarioAplicaciones } from "@/features/accesos/servicios/graphql/MOD06/tipos";

export async function GET() {
    try {
        const v_respuesta = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_APLICACIONES,
        );

        const v_respuestaTipada = v_respuesta as unknown as RespuestaObtenerFuncionesPorUsuarioAplicaciones;

        return NextResponse.json(
            { data: v_respuestaTipada.funcionesPorUsuarioAplicaciones },
            { status: 200 },
        );
    } catch (error: unknown) {
        return fn_responderFalloModulo(error, "MOD06/aplicaciones");
    }
}
