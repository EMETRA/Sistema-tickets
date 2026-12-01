/**
 * Query GraphQL para obtener funciones por usuario para aplicaciones
 *
 * Retorna:
 * - aplicacion
 * - nombre
 */
export const CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_APLICACIONES = `
  query FuncionesPorUsuarioAplicaciones {
    funcionesPorUsuarioAplicaciones {
      aplicacion
      nombre
    }
  }
`;
