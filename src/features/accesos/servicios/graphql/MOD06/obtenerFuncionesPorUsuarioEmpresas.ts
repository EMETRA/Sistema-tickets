/**
 * Query GraphQL para obtener funciones por usuario para empresas
 *
 * Retorna:
 * - empresa
 * - nombre
 */
export const CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_EMPRESAS = `
  query FuncionesPorUsuarioEmpresas {
    funcionesPorUsuarioEmpresas {
      empresa
      nombre
    }
  }
`;
