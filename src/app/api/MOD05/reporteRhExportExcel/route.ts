import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD05/reporteRhExportExcel
 *
 * Propósito: Exportar el reporte RRHH a Excel.
 */

import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_EXPORTACION_REPORTE_RH_EXCEL } from "@/features/rrhh/servicios/graphql/MOD05/obtenerExportacionReporteRhExcel";
import {
    EstatusEmpleadoRh,
    EstatusEmpleadoRh as EstatusEmpleadoRhEnum,
    CampoEmpleadoRh,
} from "@/features/rrhh/servicios/graphql/MOD05/tipos";
import type {
    RespuestaObtenerExportacionReporteRhExcel,
    EntradaReporteRh,
} from "@/features/rrhh/servicios/graphql/MOD05/tipos";

function fn_esFormatoFechaValido(dateString: string): boolean {
    const v_regexFecha = /^\d{4}-\d{2}-\d{2}$/;
    if (!v_regexFecha.test(dateString)) {
        return false;
    }

    const v_fecha = new Date(dateString);
    const v_marcaTiempo = v_fecha.getTime();

    if (typeof v_marcaTiempo !== "number" || Number.isNaN(v_marcaTiempo)) {
        return false;
    }

    const v_fechaIso = v_fecha.toISOString().split("T")[0];
    return v_fechaIso === dateString;
}

function fn_esEstatusValido(estatus: string): estatus is EstatusEmpleadoRh {
    return Object.values(EstatusEmpleadoRhEnum).includes(estatus as EstatusEmpleadoRh);
}

export async function GET(request: NextRequest) {
    try {
        const v_parametrosBusqueda = request.nextUrl.searchParams;
        const v_estatus = v_parametrosBusqueda.get("estatus");
        const v_fechaIngresoDesde = v_parametrosBusqueda.get("fechaIngresoDesde");
        const v_fechaIngresoHasta = v_parametrosBusqueda.get("fechaIngresoHasta");
        const v_campos = v_parametrosBusqueda.getAll("campos");
        const v_marcaTiempo = new Date().toISOString();

        if (!v_estatus) {
            return NextResponse.json(
                {
                    error: "Parámetro requerido ausente",
                    message: "estatus es requerido",
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        if (!fn_esEstatusValido(v_estatus)) {
            return NextResponse.json(
                {
                    error: "Estatus inválido",
                    message: `estatus debe ser uno de: ${Object.values(EstatusEmpleadoRhEnum).join(", ")} (recibido: ${v_estatus})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        if (v_fechaIngresoDesde && !fn_esFormatoFechaValido(v_fechaIngresoDesde)) {
            return NextResponse.json(
                {
                    error: "Formato de fecha inválido",
                    message: `fechaIngresoDesde debe estar en formato YYYY-MM-DD (recibido: ${v_fechaIngresoDesde})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        if (v_fechaIngresoHasta && !fn_esFormatoFechaValido(v_fechaIngresoHasta)) {
            return NextResponse.json(
                {
                    error: "Formato de fecha inválido",
                    message: `fechaIngresoHasta debe estar en formato YYYY-MM-DD (recibido: ${v_fechaIngresoHasta})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        const v_camposInterpretados = v_campos.filter(Boolean) as string[];

        if (v_camposInterpretados.length === 0) {
            return NextResponse.json(
                {
                    error: "Campos requeridos ausentes",
                    message: "Debe enviar al menos un valor de campos",
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        const v_entrada: EntradaReporteRh = {
            estatus: v_estatus as EstatusEmpleadoRh,
            fechaIngresoDesde: v_fechaIngresoDesde || null,
            fechaIngresoHasta: v_fechaIngresoHasta || null,
            campos: v_camposInterpretados as unknown as CampoEmpleadoRh[],
        };

        const v_respuesta = await fn_solicitarGraphql<Record<string, unknown>>(
            CONSULTA_OBTENER_EXPORTACION_REPORTE_RH_EXCEL,
            {
                variables: { input: v_entrada },
            },
        );

        const v_respuestaTipada = v_respuesta as unknown as RespuestaObtenerExportacionReporteRhExcel;

        return NextResponse.json(
            {
                data: v_respuestaTipada.reporteRhExportExcel,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD05/reporteRhExportExcel");
    }
}
