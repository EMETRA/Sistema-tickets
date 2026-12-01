import { falloModulo } from "@/compartido/api/graphql/module-response";
import { NextRequest, NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { GET_TICKET_TAG_CATALOG_QUERY } from "@/features/tickets/servicios/graphql/ticketTagCatalog";
import { type GetTicketTagCatalogResponse } from "@/features/tickets/servicios/graphql/types";

/**
 * GET /api/ticket-tag-catalog
 *
 * Obtiene el catálogo completo de tags disponibles
 *
 * Ejemplo:
 * GET /api/ticket-tag-catalog
 */
export async function GET(_request: NextRequest) {
    try {
        const result = await graphqlRequest<Record<string, unknown>>(GET_TICKET_TAG_CATALOG_QUERY);

        const typedResult = result as unknown as GetTicketTagCatalogResponse;

        return NextResponse.json(typedResult);
    } catch (error) {
        return falloModulo(error, "ticket-tag-catalog");
    }
}
