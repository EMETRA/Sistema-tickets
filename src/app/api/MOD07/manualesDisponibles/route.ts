import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD07/manualesDisponibles
 *
 * Propósito: Obtener el listado de manuales disponibles con filtros opcionales.
 *
 * Query params:
 * - busqueda: string
 * - categoria: EMETRA | FINANCIERO | NORMAS | OTROS | PMT | SIAF | VEHICULOS
 *
 * Respuesta exitosa (200):
 * {
 *   data: [ ManualInfo ]
 * }
 */

import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_MANUALES_DISPONIBLES } from "@/features/manuales/servicios/graphql/MOD07/obtenerManualesDisponibles";
import {
    CategoriaManual,
    CategoriaManual as CategoriaManualENUM,
} from "@/features/manuales/servicios/graphql/MOD07/tipos";
import type {
    RespuestaObtenerManualesDisponibles,
    EntradaFiltroManuales,
} from "@/features/manuales/servicios/graphql/MOD07/tipos";

function fn_esCategoriaValida(categoria: string): categoria is CategoriaManual {
    return Object.values(CategoriaManualENUM).includes(categoria as CategoriaManual);
}

export async function GET(request: NextRequest) {
    try {
        const v_parametrosBusqueda = request.nextUrl.searchParams;
        const v_busqueda = v_parametrosBusqueda.get("busqueda") || null;
        const v_categoria = v_parametrosBusqueda.get("categoria") || null;
        const v_marcaTiempo = new Date().toISOString();

        if (v_categoria && !fn_esCategoriaValida(v_categoria)) {
            return NextResponse.json(
                {
                    error: "Categoría inválida",
                    message: `categoria debe ser uno de: ${Object.values(CategoriaManualENUM).join(", ")} (recibido: ${v_categoria})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        const v_filtros: EntradaFiltroManuales = {
            busqueda: v_busqueda,
            categoria: v_categoria ? (v_categoria as CategoriaManual) : null,
        };

        const v_respuesta = await fn_solicitarGraphql<RespuestaObtenerManualesDisponibles>(
            CONSULTA_OBTENER_MANUALES_DISPONIBLES,
            {
                variables: {
                    filters: v_filtros,
                },
            },
        );

        return NextResponse.json(
            {
                data: v_respuesta.manualesDisponibles,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD07/manualesDisponibles");
    }
}
