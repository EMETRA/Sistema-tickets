/**
 * Query: Obtener perfil del usuario autenticado
 */

import type { UsuarioPerfil } from "./aplicaciones/tipos";

export const CONSULTA_OBTENER_USUARIO = `
  query GetUser {
    usuario {
      id_usuario
      nombre
      email
      rol
      perfil { id nombre descripcion }
      roles { id nombre descripcion }
      departamento
      direccion
      puesto
      permisos
    }
  }
`;

/**
 * Perfil de otra persona. El API expone `user(id)` (no `usuarioById`); los alias conservan la
 * forma `UsuarioPerfil` que usan las pantallas.
 */
export const CONSULTA_OBTENER_USUARIO_POR_ID = `
  query UsuarioById($idUsuario: Int!) {
    usuarioById: user(id: $idUsuario) {
      avatar
      departamento
      email
      id_usuario: id
      nombre: name
      rol
    }
  }
`;

export interface RespuestaObtenerUsuario {
    usuario: UsuarioPerfil;
}

export interface RespuestaObtenerUsuarioPorId {
    usuario: UsuarioPerfil;
}
