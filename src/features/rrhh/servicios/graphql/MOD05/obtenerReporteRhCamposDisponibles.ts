/**
 * Query GraphQL para obtener catálogo de campos disponibles para reporte RRHH
 *
 * Retorna:
 * - codigo
 * - etiqueta
 */
export const CONSULTA_OBTENER_REPORTE_RH_CAMPOS_DISPONIBLES = `
  query ReporteRhCamposDisponibles {
    reporteRhCamposDisponibles {
      codigo
      etiqueta
    }
  }
`;
