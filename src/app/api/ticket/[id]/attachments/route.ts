import { falloModulo } from "@/compartido/api/graphql/module-response";
import { NextRequest, NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { GET_TICKET_ATTACHMENTS_QUERY } from "@/features/tickets/servicios/graphql/ticketAttachments";
import { type GetTicketAttachmentsResponse } from "@/features/tickets/servicios/graphql/types";

interface RouteParams {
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
export async function GET(_request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json({ error: "ID de ticket requerido" }, { status: 400 });
        }

        const result = await graphqlRequest<Record<string, unknown>>(GET_TICKET_ATTACHMENTS_QUERY, {
            variables: { ticketId: id },
        });

        const typedResult = result as unknown as GetTicketAttachmentsResponse;

        return NextResponse.json(typedResult);
    } catch (error) {
        return falloModulo(error, "ticket/[id]/attachments");
    }
}
