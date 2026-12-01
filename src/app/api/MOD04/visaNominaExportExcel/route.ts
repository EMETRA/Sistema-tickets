import { fn_responderFalloModulo } from "@/compartido/api/graphql/respuestaModulo";
import { NextRequest, NextResponse } from "next/server";
import { fn_solicitarGraphql } from "@/compartido/api/graphql/cliente";
import { CONSULTA_OBTENER_EXPORTACION_VISA_NOMINA_EXCEL } from "@/features/rrhh/servicios/graphql/MOD04/obtenerExportacionVisaNominaExcel";
import type {
    RespuestaObtenerExportacionVisaNominaExcel,
    EntradaVisaNomina,
} from "@/features/rrhh/servicios/graphql/MOD04/tipos";

function fn_obtenerCamposFaltantes(params: URLSearchParams): string[] {
    return ["empresa", "tipoNomina", "maestroNomina", "tipoPago", "unidadPresupuestaria"].filter(
        (field) => !params.get(field) || params.get(field)?.trim() === "",
    );
}

export async function GET(request: NextRequest) {
    try {
        const v_parametrosBusqueda = request.nextUrl.searchParams;
        const v_camposFaltantes = fn_obtenerCamposFaltantes(v_parametrosBusqueda);
        const v_marcaTiempo = new Date().toISOString();

        if (v_camposFaltantes.length > 0) {
            return NextResponse.json(
                {
                    error: "Parámetros requeridos ausentes",
                    message: `Faltan los siguientes parámetros: ${v_camposFaltantes.join(", ")}`,
                    timestamp: v_marcaTiempo,
                },
                { status: 400 },
            );
        }

        const v_entrada: EntradaVisaNomina = {
            empresa: String(v_parametrosBusqueda.get("empresa") ?? ""),
            tipoNomina: String(v_parametrosBusqueda.get("tipoNomina") ?? ""),
            maestroNomina: String(v_parametrosBusqueda.get("maestroNomina") ?? ""),
            tipoPago: String(v_parametrosBusqueda.get("tipoPago") ?? ""),
            unidadPresupuestaria: String(v_parametrosBusqueda.get("unidadPresupuestaria") ?? ""),
        };

        const v_respuesta = await fn_solicitarGraphql<RespuestaObtenerExportacionVisaNominaExcel>(
            CONSULTA_OBTENER_EXPORTACION_VISA_NOMINA_EXCEL,
            { variables: { input: v_entrada } },
        );

        return NextResponse.json({ data: v_respuesta.visaNominaExportExcel }, { status: 200 });
    } catch (error: unknown) {
        return fn_responderFalloModulo(error, "MOD04/visaNominaExportExcel");
    }
}
