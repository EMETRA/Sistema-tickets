import { falloModulo } from "@/compartido/api/graphql/module-response";
import { NextRequest, NextResponse } from "next/server";
import { graphqlRequest } from "@/compartido/api/graphql/client";
import { GET_VISA_NOMINA_EXPORT_EXCEL_QUERY } from "@/features/rrhh/servicios/graphql/MOD04/getVisaNominaExportExcel";
import type {
    GetVisaNominaExportExcelResponse,
    VisaNominaInput,
} from "@/features/rrhh/servicios/graphql/MOD04/types";

function getMissingFields(params: URLSearchParams): string[] {
    return ["empresa", "tipoNomina", "maestroNomina", "tipoPago", "unidadPresupuestaria"].filter(
        (field) => !params.get(field) || params.get(field)?.trim() === "",
    );
}

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const missingFields = getMissingFields(searchParams);
        const timestamp = new Date().toISOString();

        if (missingFields.length > 0) {
            return NextResponse.json(
                {
                    error: "Parámetros requeridos ausentes",
                    message: `Faltan los siguientes parámetros: ${missingFields.join(", ")}`,
                    timestamp,
                },
                { status: 400 },
            );
        }

        const input: VisaNominaInput = {
            empresa: String(searchParams.get("empresa") ?? ""),
            tipoNomina: String(searchParams.get("tipoNomina") ?? ""),
            maestroNomina: String(searchParams.get("maestroNomina") ?? ""),
            tipoPago: String(searchParams.get("tipoPago") ?? ""),
            unidadPresupuestaria: String(searchParams.get("unidadPresupuestaria") ?? ""),
        };

        const response = await graphqlRequest<GetVisaNominaExportExcelResponse>(
            GET_VISA_NOMINA_EXPORT_EXCEL_QUERY,
            { variables: { input } },
        );

        return NextResponse.json({ data: response.visaNominaExportExcel }, { status: 200 });
    } catch (error: unknown) {
        return falloModulo(error, "MOD04/visaNominaExportExcel");
    }
}
