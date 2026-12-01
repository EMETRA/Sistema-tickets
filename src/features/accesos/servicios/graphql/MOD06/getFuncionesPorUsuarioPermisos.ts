/**
 * Query GraphQL para obtener funciones por usuario con permisos
 *
 * Parámetros:
 * - input: FuncionesPorUsuarioConsultaInput
 *
 * Retorna:
 * - aplicacion
 * - asignaUsuario
 * - empresa
 * - funciones (funcion, nombre, permitido, uso)
 * - totalPermitidas
 */
export const CONSULTA_OBTENER_FUNCIONES_POR_USUARIO_PERMISOS = `
  query FuncionesPorUsuarioPermisos($input: FuncionesPorUsuarioConsultaInput!) {
    funcionesPorUsuarioPermisos(input: $input) {
      aplicacion
      asignaUsuario
      empresa
      funciones {
        funcion
        nombre
        permitido
        uso
      }
      totalPermitidas
    }
  }
`;
