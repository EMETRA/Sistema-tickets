import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD07/manual
 *
 * Propósito: Obtener un manual por ID.
 *
 * Query params:
 * - id: number
 *
 * Respuesta exitosa (200):
 * {
 *   data: ManualInfo
 * }
 */

import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_MANUAL } from "@/features/manuales/servicios/graphql/MOD07/obtenerManual";
import type { RespuestaObtenerManual } from "@/features/manuales/servicios/graphql/MOD07/tipos";

export async function GET(request: NextRequest) {
    try {
        const v_parametrosBusqueda = request.nextUrl.searchParams;
        const v_parametroId = v_parametrosBusqueda.get("id");
        const v_marcaTiempo = new Date().toISOString();

        if (!v_parametroId) {
            return NextResponse.json(
                {
                    error: "Parámetro requerido ausente",
                    message: "id es requerido",
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        const v_id = Number(v_parametroId);

        if (Number.isNaN(v_id) || !Number.isInteger(v_id) || v_id <= 0) {
            return NextResponse.json(
                {
                    error: "ID inválido",
                    message: `id debe ser un entero positivo (recibido: ${v_parametroId})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        const v_respuesta = await fn_solicitarGraphql<RespuestaObtenerManual>(CONSULTA_OBTENER_MANUAL, {
            variables: {
                manualId: v_id,
            },
        });

        return NextResponse.json(
            {
                data: v_respuesta.manual,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD07/manual");
    }
}
