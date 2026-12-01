export const MUTACION_GUARDAR_FUNCIONES = `
  mutation GuardarFunciones($input: GuardarFuncionesPorUsuarioInput!) {
    guardarFuncionesPorUsuario(input: $input) { success message totalPermisos bitacoraId }
  }
`;
export const MUTACION_COPIAR_FUNCIONES = `
  mutation CopiarFunciones($input: CopiarFuncionesPorUsuarioInput!) {
    copiarFuncionesPorUsuario(input: $input) { success message filasInsertadas bitacoraId }
  }
`;
