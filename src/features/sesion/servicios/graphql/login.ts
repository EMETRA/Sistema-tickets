/**
 * Login Mutation
 */

/**
 * Mutation GraphQL para Login
 *
 * Variables: LoginInput { email, clave }
 * Respuesta: { login: LoginResponse }
 *
 */
export const MUTACION_INICIAR_SESION = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      token
      requiereActivacion
      refresh_token
      expires_in
    }
  }
`;
