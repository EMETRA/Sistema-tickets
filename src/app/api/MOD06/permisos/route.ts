import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_PERMISOS } from "@/features/accesos/servicios/graphql/MOD06/obtenerFuncionesPorUsuarioPermisos";
import type {
    RespuestaObtenerFuncionesPorUsuarioPermisos,
    EntradaFuncionesPorUsuarioConsulta,
} from "@/features/accesos/servicios/graphql/MOD06/tipos";

export async function POST(request: NextRequest) {
    try {
        const v_cuerpo = await request.json();

        if (!v_cuerpo?.empresa || !v_cuerpo?.asignaUsuario || !v_cuerpo?.aplicacion) {
            const v_marcaTiempo = new Date().toISOString();
            return NextResponse.json(
                {
                    error: "Missing parameters",
                    message: "empresa, asignaUsuario y aplicacion son requeridos",
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        const v_entrada: EntradaFuncionesPorUsuarioConsulta = {
            empresa: String(v_cuerpo.empresa),
            asignaUsuario: String(v_cuerpo.asignaUsuario),
            aplicacion: String(v_cuerpo.aplicacion),
        };

        const v_respuesta = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_PERMISOS,
            {
                variables: { input: v_entrada },
            },
        );

        const v_respuestaTipada = v_respuesta as unknown as RespuestaObtenerFuncionesPorUsuarioPermisos;

        return NextResponse.json({ data: v_respuestaTipada.funcionesPorUsuarioPermisos }, { status: 200 });
    } catch (error: unknown) {
        return fn_responderFalloModulo(error, "MOD06/permisos");
    }
}
