import { fn_responderFalloModulo } from "@/compartido/api/graphql/module-response";
import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/client";
import { CONSULTA_OBTENER_USUARIOS } from "@/features/tickets/servicios/graphql/getUsers";
import { type RespuestaObtenerUsuarios } from "@/features/tickets/servicios/graphql/usuarios.types";

/**
 * GET /api/users
 *
 * Devuelve la lista de usuarios
 */
export async function GET(_request: NextRequest) {
    try {
        const v_resultado = await fn_solicitarGraphql<Record<string, unknown>>(CONSULTA_OBTENER_USUARIOS);
        const v_tipado = v_resultado as unknown as RespuestaObtenerUsuarios;
        return NextResponse.json(v_tipado);
    } catch (error) {
        return fn_responderFalloModulo(error, "users");
    }
}
