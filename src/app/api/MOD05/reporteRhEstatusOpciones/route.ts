import { falloModulo } from "@/compartido/api/graphql/module-response";
/**
 * Route Handler: GET /api/MOD05/reporteRhEstatusOpciones
 *
 * Propósito: Obtener opciones de estatus para el reporte RRHH.
 */

import { NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { GET_REPORTE_RH_ESTATUS_OPCIONES_QUERY } from "@/features/rrhh/servicios/graphql/MOD05/getReporteRhEstatusOpciones";
import type { GetReporteRhEstatusOpcionesResponse } from "@/features/rrhh/servicios/graphql/MOD05/types";

export async function GET() {
    try {
        const response = await graphqlRequest<Record<string, unknown>>(
            GET_REPORTE_RH_ESTATUS_OPCIONES_QUERY,
            {},
        );

        const typedResponse = response as unknown as GetReporteRhEstatusOpcionesResponse;

        return NextResponse.json(
            {
                data: typedResponse.reporteRhEstatusOpciones,
            },
            { status: 200 },
        );
    } catch (error) {
        return falloModulo(error, "MOD05/reporteRhEstatusOpciones");
    }
}
