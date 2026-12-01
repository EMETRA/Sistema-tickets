import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_TICKETS } from "@/features/tickets/servicios/graphql/obtenerTickets";
import {
    type RespuestaObtenerTickets,
    type EntradaFiltroTicket,
} from "@/features/tickets/servicios/graphql/tipos";

/**
 * GET /api/tickets
 *
 * Query params soportados:
 * - categoriaId?: string
 * - estadoId?: string
 * - prioridadId?: string
 * - usuarioAsignadoId?: string
 *
 * Ejemplo:
 * GET /api/tickets?estadoId=1&prioridadId=2
 */
export async function GET(request: NextRequest) {
    try {
        // Extraer query params
        const v_parametrosBusqueda = request.nextUrl.searchParams;

        // Construir objeto de filtros a partir de query params
        const v_filtros: EntradaFiltroTicket = {};

        // Campos que deben ser convertidos a números
        const v_camposNumericos = new Set([
            "estadoId",
            "usuarioAsignadoId",
            "usuarioCreadorId",
            "categoriaId",
            "prioridadId",
        ]);

        const v_clavesFiltro: (keyof EntradaFiltroTicket)[] = [
            "categoriaId",
            "estadoId",
            "prioridadId",
            "usuarioAsignadoId",
            "usuarioCreadorId",
        ];

        for (const v_clave of v_clavesFiltro) {
            const v_valor = v_parametrosBusqueda.get(v_clave);
            if (v_valor) {
                if (v_camposNumericos.has(v_clave)) {
                    const v_valorNum = parseInt(v_valor, 10);
                    if (!isNaN(v_valorNum)) {
                        v_filtros[v_clave] = v_valorNum as never;
                    }
                } else {
                    v_filtros[v_clave] = v_valor as never;
                }
            }
        }

        const v_resultado = await fn_solicitarGraphql<Record<string, unknown>>(CONSULTA_OBTENER_TICKETS, {
            variables: {
                filters: Object.keys(v_filtros).length > 0 ? v_filtros : undefined,
            },
        });

        const v_resultadoTipado = v_resultado as unknown as RespuestaObtenerTickets;

        return NextResponse.json(v_resultadoTipado);
    } catch (error) {
        return fn_responderFalloModulo(error, "tickets");
    }
}
