import { NextRequest, NextResponse } from "next/server";
import { ManejadorError } from "@/compartido/api/graphql/errores";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_TICKETS_POR_ID_USUARIO } from "@/features/tickets/servicios/graphql/obtenerTicketsPorIdUsuario";
import { type Ticket } from "@/features/tickets/servicios/graphql/tipos";

export async function GET(_request: NextRequest, context: { params: Promise<{ userId: string }> }) {
    const { userId: v_crudo } = await context.params;
    const v_idUsuario = Number(v_crudo);
    if (!/^\d+$/.test(v_crudo) || !Number.isSafeInteger(v_idUsuario) || v_idUsuario <= 0) {
        return NextResponse.json({ error: "El usuario no es válido." }, { status: 400 });
    }
    try {
        const v_resultado = await fn_solicitarGraphql<{ ticketsByUsuarioCreador: Ticket[] }>(
            CONSULTA_OBTENER_TICKETS_POR_ID_USUARIO,
            { variables: { idUsuario: v_idUsuario } },
        );
        if (!Array.isArray(v_resultado.ticketsByUsuarioCreador)) throw new Error("Respuesta incompleta");
        return NextResponse.json(
            { tickets: v_resultado.ticketsByUsuarioCreador },
            { headers: { "Cache-Control": "no-store" } },
        );
    } catch (error) {
        return NextResponse.json(
            { error: "No se pudieron cargar las solicitudes del usuario." },
            { status: ManejadorError.isAuthError(error) ? 401 : 503 },
        );
    }
}
