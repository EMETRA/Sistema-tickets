/**
 * Constantes Globales
 */

/**
 * Mensajes de error generales
 */
export const MENSAJES_ERROR = {
    UNAUTHORIZED: "No autorizado. Por favor inicia sesión nuevamente.",
    FORBIDDEN: "No tienes permiso para realizar esta acción.",
    NOT_FOUND: "Recurso no encontrado.",
    SERVER_ERROR: "Error del servidor. Intenta nuevamente.",
    NETWORK_ERROR: "Error de conexión. Verifica tu conexión a internet.",
    UNKNOWN_ERROR: "Error desconocido. Intenta nuevamente.",
    VALIDATION_ERROR: "Verifica los datos ingresados.",
} as const;

/**
 * Roles de usuario
 */
export const ROLES_USUARIO = {
    USUARIO: "USUARIO",
    TECNICO: "TECNICO",
    ADMINISTRADOR: "ADMINISTRADOR",
    DESARROLLADOR: "DESARROLLADOR",
} as const;
