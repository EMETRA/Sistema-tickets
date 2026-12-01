/**
 * Query GraphQL para exportar el reporte RRHH a Excel
 *
 * Parámetros:
 * - input: ReporteRhInput
 *
 * Retorna:
 * - contentBase64
 * - filename
 * - mimeType
 * - totalFilas
 */
export const CONSULTA_OBTENER_EXPORTACION_REPORTE_RH_EXCEL = `
  query ReporteRhExportExcel($input: ReporteRhInput!) {
    reporteRhExportExcel(input: $input) {
      contentBase64
      filename
      mimeType
      totalFilas
    }
  }
`;
