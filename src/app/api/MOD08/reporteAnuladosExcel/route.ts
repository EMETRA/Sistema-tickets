import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
/**
 * Route Handler: GET /api/MOD08/reporteAnuladosExcel
 *
 * Propósito: Exportar reportes anulados a Excel
 *
 * Parámetros de query string requeridos:
 * - fechaInicio: string (YYYY-MM-DD)
 * - fechaFin: string (YYYY-MM-DD)
 * - tipoReporte: string (RECIBOS_PAGO | TICKET_PARQUEOS | PARALELO_FORMAS)
 *
 * Validaciones:
 * - Todas las fechas son requeridas
 * - Formato debe ser YYYY-MM-DD
 * - Fechas deben ser válidas en el calendario
 * - fechaInicio <= fechaFin
 * - Requiere permisos financieros (Bearer)
 * - Registra en bitácora si está configurada
 *
 * Respuesta exitosa (200):
 * {
 *   data: {
 *     filename: "recibos_pago_20260508_143522.xls",
 *     mimeType: "application/vnd.ms-excel",
 *     contentBase64: "...",
 *     totalFilas: 42,
 *     bitacoraId: 12345
 *   }
 * }
 *
 * Nota: El frontend debe decodificar el base64 y descargar el archivo
 */

import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_REPORTE_ANULADOS_EXCEL } from "@/features/financiero/servicios/graphql/MOD08/obtenerReporteAnuladosExcel";
import {
    TipoReporteAnulado,
    TipoReporteAnulado as TipoReporteAnuladoEnum,
} from "@/features/financiero/servicios/graphql/MOD08/tipos";
import type {
    RespuestaObtenerReporteAnuladosExcel,
    EntradaReporteAnulados,
} from "@/features/financiero/servicios/graphql/MOD08/tipos";

/**
 * Valida el formato de una fecha YYYY-MM-DD
 */
function fn_esFormatoFechaValido(dateString: string): boolean {
    const v_regexFecha = /^\d{4}-\d{2}-\d{2}$/;
    if (!v_regexFecha.test(dateString)) {
        return false;
    }

    // Validar que sea una fecha válida en el calendario
    const v_fecha = new Date(dateString);
    const v_marcaTiempo = v_fecha.getTime();

    if (typeof v_marcaTiempo !== "number" || Number.isNaN(v_marcaTiempo)) {
        return false;
    }

    const v_fechaIso = v_fecha.toISOString().split("T")[0];
    return v_fechaIso === dateString;
}

/**
 * Valida el tipo de reporte
 */
function fn_esTipoReporteValido(tipo: string): tipo is TipoReporteAnulado {
    return Object.values(TipoReporteAnuladoEnum).includes(tipo as TipoReporteAnulado);
}

export async function GET(request: NextRequest) {
    try {
        const v_parametrosBusqueda = request.nextUrl.searchParams;
        const v_fechaInicio = v_parametrosBusqueda.get("fechaInicio");
        const v_fechaFin = v_parametrosBusqueda.get("fechaFin");
        const v_tipoReporte = v_parametrosBusqueda.get("tipoReporte");

        const v_marcaTiempo = new Date().toISOString();

        // Validar parámetros requeridos
        if (!v_fechaInicio) {
            return NextResponse.json(
                {
                    error: "Parámetro requerido ausente",
                    message: "fechaInicio es requerido (formato: YYYY-MM-DD)",
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        if (!v_fechaFin) {
            return NextResponse.json(
                {
                    error: "Parámetro requerido ausente",
                    message: "fechaFin es requerido (formato: YYYY-MM-DD)",
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        if (!v_tipoReporte) {
            return NextResponse.json(
                {
                    error: "Parámetro requerido ausente",
                    message: "tipoReporte es requerido (RECIBOS_PAGO | TICKET_PARQUEOS | PARALELO_FORMAS)",
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        // Validar formato de fechas
        if (!fn_esFormatoFechaValido(v_fechaInicio)) {
            return NextResponse.json(
                {
                    error: "Formato de fecha inválido",
                    message: `fechaInicio debe estar en formato YYYY-MM-DD (recibido: ${v_fechaInicio})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        if (!fn_esFormatoFechaValido(v_fechaFin)) {
            return NextResponse.json(
                {
                    error: "Formato de fecha inválido",
                    message: `fechaFin debe estar en formato YYYY-MM-DD (recibido: ${v_fechaFin})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        // Validar que fechaInicio <= fechaFin
        if (v_fechaInicio > v_fechaFin) {
            return NextResponse.json(
                {
                    error: "Rango de fechas inválido",
                    message: `fechaInicio (${v_fechaInicio}) debe ser menor o igual a fechaFin (${v_fechaFin})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        // Validar tipo de reporte
        if (!fn_esTipoReporteValido(v_tipoReporte)) {
            return NextResponse.json(
                {
                    error: "Tipo de reporte inválido",
                    message: `tipoReporte debe ser uno de: RECIBOS_PAGO, TICKET_PARQUEOS, PARALELO_FORMAS (recibido: ${v_tipoReporte})`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        // Construir input para GraphQL
        const v_entrada: EntradaReporteAnulados = {
            fechaInicio: v_fechaInicio,
            fechaFin: v_fechaFin,
            tipoReporte: v_tipoReporte as TipoReporteAnulado,
        };

        const v_respuesta = await fn_solicitarGraphql<RespuestaObtenerReporteAnuladosExcel>(
            CONSULTA_OBTENER_REPORTE_ANULADOS_EXCEL,
            {
                variables: { input: v_entrada },
            },
        );

        return NextResponse.json(
            {
                data: v_respuesta.reporteAnuladosExportExcel,
            },
            { status: 200 },
        );
    } catch (error) {
        return fn_responderFalloModulo(error, "MOD08/reporteAnuladosExcel");
    }
}
