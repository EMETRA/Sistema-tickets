/**
 * Query GraphQL para obtener todos los usuarios
 */
export const CONSULTA_OBTENER_USUARIOS = `
  query Users {
    users {
      avatar
      departamento
      email
      id
      name
      rol
      status
    }
  }
`;

export type { RespuestaObtenerUsuarios } from "./usuarios.types";
