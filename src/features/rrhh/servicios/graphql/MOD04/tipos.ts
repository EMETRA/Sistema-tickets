/**
 * Types para MOD04 - Reporte VISA Nómina
 */
export interface EntradaVisaNomina {
    empresa: string;
    tipoNomina: string;
    maestroNomina: string;
    tipoPago: string;
    unidadPresupuestaria: string;
}

export interface ExportacionVisaNominaExcel {
    contentBase64: string;
    filename: string;
    mimeType: string;
    totalEmpleados: number;
    totalMovimientos: number;
}

export interface RespuestaObtenerExportacionVisaNominaExcel {
    visaNominaExportExcel: ExportacionVisaNominaExcel;
}
