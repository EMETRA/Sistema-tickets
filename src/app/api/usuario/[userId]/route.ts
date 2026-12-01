import { NextRequest, NextResponse } from "next/server";
import { ManejadorError } from "@/compartido/api/graphql/errores";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_USUARIO_POR_ID } from "@/compartido/api/graphql/usuario";
import { type UsuarioPerfil } from "@/compartido/api/graphql/aplicaciones/tipos";

export async function GET(_request: NextRequest, context: { params: Promise<{ userId: string }> }) {
    const { userId: v_crudo } = await context.params;
    const v_idUsuario = Number(v_crudo);
    if (!/^\d+$/.test(v_crudo) || !Number.isSafeInteger(v_idUsuario) || v_idUsuario <= 0) {
        return NextResponse.json({ error: "El usuario no es válido." }, { status: 400 });
    }
    try {
        const v_resultado = await fn_solicitarGraphql<{ usuarioById: UsuarioPerfil | null }>(
            CONSULTA_OBTENER_USUARIO_POR_ID,
            {
                variables: { idUsuario: v_idUsuario },
            },
        );
        if (!v_resultado.usuarioById)
            return NextResponse.json({ error: "No se encontró el perfil." }, { status: 404 });
        return NextResponse.json(
            { usuario: v_resultado.usuarioById },
            { headers: { "Cache-Control": "no-store" } },
        );
    } catch (error) {
        return NextResponse.json(
            { error: "No se pudo cargar el perfil." },
            { status: ManejadorError.isAuthError(error) ? 401 : 503 },
        );
    }
}
