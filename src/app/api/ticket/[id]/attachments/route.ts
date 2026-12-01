import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_ADJUNTOS_TICKET } from "@/features/tickets/servicios/graphql/adjuntosTicket";
import { type RespuestaObtenerAdjuntosTicket } from "@/features/tickets/servicios/graphql/tipos";

interface ParametrosRuta {
    params: Promise<{
        id: string;
    }>;
}

/**
 * GET /api/ticket/[id]/attachments
 *
 * Obtiene los adjuntos de un ticket específico
 *
 * Ejemplo:
 * GET /api/ticket/1/attachments
 */
export async function GET(_request: NextRequest, { params }: ParametrosRuta) {
    try {
        const { id: v_id } = await params;

        if (!v_id) {
            return NextResponse.json({ error: "ID de ticket requerido" }, { status: 400 });
        }

        const v_resultado = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_ADJUNTOS_TICKET,
            {
                variables: { ticketId: v_id },
            },
        );

        const v_resultadoTipado = v_resultado as unknown as RespuestaObtenerAdjuntosTicket;

        return NextResponse.json(v_resultadoTipado);
    } catch (error) {
        return fn_responderFalloModulo(error, "ticket/[id]/attachments");
    }
}
