import { fn_responderFalloModulo } from "@/compartido/api/graphql/module-response";
import { NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/client";
import { CONSULTA_OBTENER_USUARIO, type RespuestaObtenerUsuario } from "@/compartido/api/graphql/usuario";

export async function GET() {
    try {
        const v_resultado = await fn_solicitarGraphql<RespuestaObtenerUsuario>(CONSULTA_OBTENER_USUARIO);
        if (!v_resultado?.usuario?.id_usuario) throw new Error("PERFIL_INCOMPLETO");
        return NextResponse.json(v_resultado, { headers: { "Cache-Control": "private, no-store" } });
    } catch (error) {
        return fn_responderFalloModulo(error, "usuario");
    }
}
