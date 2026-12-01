import { falloModulo } from "@/api/graphql/module-response";
import { NextRequest, NextResponse } from "next/server";
import { graphqlRequest } from "@/api/graphql/client";
import { GET_TICKET_TAG_CATALOG_QUERY } from "@/api/graphql/tickets/ticketTagCatalog";
import { type GetTicketTagCatalogResponse } from "@/api/graphql/tickets/types";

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
