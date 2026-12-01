import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_CATALOGO_ETIQUETA_TICKET } from "@/features/tickets/servicios/graphql/catalogoEtiquetaTicket";
import { type RespuestaObtenerCatalogoEtiquetaTicket } from "@/features/tickets/servicios/graphql/tipos";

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
        const v_resultado = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_CATALOGO_ETIQUETA_TICKET,
        );

        const v_resultadoTipado = v_resultado as unknown as RespuestaObtenerCatalogoEtiquetaTicket;

        return NextResponse.json(v_resultadoTipado);
    } catch (error) {
        return fn_responderFalloModulo(error, "ticket-tag-catalog");
    }
}
