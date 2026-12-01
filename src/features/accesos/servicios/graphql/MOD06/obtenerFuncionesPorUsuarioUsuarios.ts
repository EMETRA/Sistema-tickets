/**
 * Query GraphQL para obtener funciones por usuario para usuarios
 *
 * Retorna:
 * - asignaUsuario
 * - usuario
 */
export const CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_USUARIOS = `
  query FuncionesPorUsuarioUsuarios {
    funcionesPorUsuarioUsuarios {
      asignaUsuario
      usuario
    }
  }
`;
