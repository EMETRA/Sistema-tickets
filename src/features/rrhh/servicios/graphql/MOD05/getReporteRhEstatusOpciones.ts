/**
 * Query GraphQL para obtener opciones de status para reporte RRHH
 *
 * Retorna:
 * - codigo
 * - etiqueta
 */
export const CONSULTA_OBTENER_REPORTE_RH_ESTATUS_OPCIONES = `
  query ReporteRhEstatusOpciones {
    reporteRhEstatusOpciones {
      codigo
      etiqueta
    }
  }
`;
