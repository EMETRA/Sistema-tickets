import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD05/reporteRhCamposDisponibles
 *
 * Propósito: Obtener el catálogo de campos disponibles para el reporte RRHH.
 */

import { NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_REPORTE_RH_CAMPOS_DISPONIBLES } from "@/features/rrhh/servicios/graphql/MOD05/obtenerReporteRhCamposDisponibles";
import type { RespuestaObtenerReporteRhCamposDisponibles } from "@/features/rrhh/servicios/graphql/MOD05/tipos";

export async function GET() {
    try {
        const v_respuesta = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_REPORTE_RH_CAMPOS_DISPONIBLES,
            {},
        );

        const v_respuestaTipada = v_respuesta as unknown as RespuestaObtenerReporteRhCamposDisponibles;

        return NextResponse.json(
            {
                data: v_respuestaTipada.reporteRhCamposDisponibles,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD05/reporteRhCamposDisponibles");
    }
}
