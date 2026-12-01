import { falloModulo } from "@/compartido/api/graphql/module-response";
/**
 * Route Handler: GET /api/MOD07/manualesAgrupados
 *
 * Propósito: Obtener manuales agrupados por categoría con filtros opcionales.
 *
 * Query params:
 * - busqueda: string
 * - categoria: EMETRA | FINANCIERO | NORMAS | OTROS | PMT | SIAF | VEHICULOS
 *
 * Respuesta exitosa (200):
 * {
 *   data: [ ManualesPorCategoria ]
 * }
 */

import { NextRequest, NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { GET_MANUALES_AGRUPADOS_QUERY } from "@/features/manuales/servicios/graphql/MOD07/getManualesAgrupados";
import {
    CategoriaManual,
    CategoriaManual as CategoriaManualENUM,
} from "@/features/manuales/servicios/graphql/MOD07/types";
import type {
    GetManualesAgrupadosResponse,
    ManualesFilterInput,
} from "@/features/manuales/servicios/graphql/MOD07/types";

function isValidCategoria(categoria: string): categoria is CategoriaManual {
    return Object.values(CategoriaManualENUM).includes(categoria as CategoriaManual);
}

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const busqueda = searchParams.get("busqueda") || null;
        const categoria = searchParams.get("categoria") || null;
        const timestamp = new Date().toISOString();

        if (categoria && !isValidCategoria(categoria)) {
            return NextResponse.json(
                {
                    error: "Categoría inválida",
                    message: `categoria debe ser uno de: ${Object.values(CategoriaManualENUM).join(", ")} (recibido: ${categoria})`,
                    timestamp,
                },
                { status: 400 },
            );
        }

        const filters: ManualesFilterInput = {
            busqueda,
            categoria: categoria ? (categoria as CategoriaManual) : null,
        };

        const response = await graphqlRequest<Record<string, unknown>>(GET_MANUALES_AGRUPADOS_QUERY, {
            variables: {
                filters,
            },
        });

        const typedResponse = response as unknown as GetManualesAgrupadosResponse;

        return NextResponse.json(
            {
                data: typedResponse.manualesAgrupados,
            },
            { status: 200 },
        );
    } catch (error) {
        return falloModulo(error, "MOD07/manualesAgrupados");
    }
}
