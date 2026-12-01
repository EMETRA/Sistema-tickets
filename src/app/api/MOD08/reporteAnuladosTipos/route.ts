import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD08/reporteAnuladosTipos
 *
 * Propósito: Obtener catálogo de tipos de reportes de anulados
 * Uso: Poblar select en formulario de reportes anulados
 *
 * Parámetros: Ninguno
 *
 * Respuesta exitosa (200):
 * {
 *   data: [
 *     { codigo: "RECIBOS_PAGO", etiqueta: "Recibos de Pago" },
 *     { codigo: "TICKET_PARQUEOS", etiqueta: "Tickets de Parqueo" },
 *     { codigo: "PARALELO_FORMAS", etiqueta: "Paralelo de Formas" }
 *   ]
 * }
 */

import { NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_REPORTE_ANULADOS_TIPOS } from "@/features/financiero/servicios/graphql/MOD08/obtenerReporteAnuladosTipos";
import type { RespuestaObtenerReporteAnuladosTipos } from "@/features/financiero/servicios/graphql/MOD08/tipos";

export async function GET() {
    try {
        const v_respuesta = await fn_solicitarGraphql<RespuestaObtenerReporteAnuladosTipos>(
            CONSULTA_OBTENER_REPORTE_ANULADOS_TIPOS,
            {},
        );

        return NextResponse.json(
            {
                data: v_respuesta.reporteAnuladosTipos,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD08/reporteAnuladosTipos");
    }
}
