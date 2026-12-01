import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD07/manualesCategorias
 *
 * Propósito: Obtener categorías de manuales disponibles.
 *
 * Respuesta exitosa (200):
 * {
 *   data: [ { codigo, etiqueta, total } ]
 * }
 */

import { NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_MANUALES_CATEGORIAS } from "@/features/manuales/servicios/graphql/MOD07/obtenerManualesCategorias";
import type { RespuestaObtenerManualesCategorias } from "@/features/manuales/servicios/graphql/MOD07/tipos";

export async function GET() {
    try {
        const v_respuesta = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_MANUALES_CATEGORIAS,
        );

        const v_respuestaTipada = v_respuesta as unknown as RespuestaObtenerManualesCategorias;

        return NextResponse.json(
            {
                data: v_respuestaTipada.manualesCategorias,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD07/manualesCategorias");
    }
}
