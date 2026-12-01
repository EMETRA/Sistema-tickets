import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD05/reporteRhEstatusOpciones
 *
 * Propósito: Obtener opciones de estatus para el reporte RRHH.
 */

import { NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_REPORTE_RH_ESTATUS_OPCIONES } from "@/features/rrhh/servicios/graphql/MOD05/obtenerReporteRhEstatusOpciones";
import type { RespuestaObtenerReporteRhEstatusOpciones } from "@/features/rrhh/servicios/graphql/MOD05/tipos";

export async function GET() {
    try {
        const v_respuesta = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_REPORTE_RH_ESTATUS_OPCIONES,
            {},
        );

        const v_respuestaTipada = v_respuesta as unknown as RespuestaObtenerReporteRhEstatusOpciones;

        return NextResponse.json(
            {
                data: v_respuestaTipada.reporteRhEstatusOpciones,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD05/reporteRhEstatusOpciones");
    }
}
