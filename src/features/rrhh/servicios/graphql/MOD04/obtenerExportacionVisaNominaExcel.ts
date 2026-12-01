/**
 * Query GraphQL para exportar VISA Nómina a Excel
 *
 * Parámetros:
 * - input: VisaNominaInput
 *
 * Retorna:
 * - contentBase64
 * - filename
 * - mimeType
 * - totalEmpleados
 * - totalMovimientos
 */
export const CONSULTA_OBTENER_EXPORTACION_VISA_NOMINA_EXCEL = `
  query VisaNominaExportExcel($input: VisaNominaInput!) {
    visaNominaExportExcel(input: $input) {
      contentBase64
      filename
      mimeType
      totalEmpleados
      totalMovimientos
    }
  }
`;
