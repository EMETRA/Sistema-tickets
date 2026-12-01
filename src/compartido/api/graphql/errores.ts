import { MENSAJES_ERROR } from "@/compartido/configuracion/constantes";
import { ClientError } from "graphql-request";

/**
 * Tipos de error que podemos identificar
 */
export enum TipoError {
    AUTH_ERROR = "AUTH_ERROR",
    FORBIDDEN_ERROR = "FORBIDDEN_ERROR",
    NOT_FOUND_ERROR = "NOT_FOUND_ERROR",
    VALIDATION_ERROR = "VALIDATION_ERROR",
    NETWORK_ERROR = "NETWORK_ERROR",
    TIMEOUT_ERROR = "TIMEOUT_ERROR",
    GRAPHQL_ERROR = "GRAPHQL_ERROR",
    UNKNOWN_ERROR = "UNKNOWN_ERROR",
}

/**
 * Interfaz para información detallada del error
 */
export interface InfoError {
    type: TipoError;
    message: string;
    statusCode?: number;
    originalError?: unknown;
    graphQLErrors?: Array<{
        message: string;
        extensions?: Record<string, unknown>;
    }>;
}

/**
 * Clase personalizada para errores normalizados
 */
export class ErrorApp extends Error {
    type: TipoError;
    statusCode?: number;
    graphQLErrors?: Array<{
        message: string;
        extensions?: Record<string, unknown>;
    }>;
    originalError?: unknown;

    constructor(info: InfoError) {
        super(info.message);
        this.name = "AppError";
        this.type = info.type;
        this.statusCode = info.statusCode;
        this.graphQLErrors = info.graphQLErrors;
        this.originalError = info.originalError;
    }
}

/**
 * Manejador centralizado de errores de GraphQL
 *
 * Maneja los errores que vienen de graphql-request de forma segura y predecible.
 * Esto incluye:
 * - Errores GraphQL (invallidaciones, autenticación, etc.)
 * - Errores de red (conexión, timeout, etc.)
 * - Errores HTTP (401, 403, 404, 500, etc.)
 */
export class ManejadorError {
    /**
     * Verificar si el error es un ClientError de graphql-request
     */
    private static isClientError(error: unknown): error is ClientError {
        return error instanceof ClientError;
    }

    /**
     * Extraer los errores GraphQL del ClientError
     */
    private static extractGraphQLErrors(
        error: ClientError,
    ): Array<{ message: string; extensions?: Record<string, unknown> }> | undefined {
        // graphql-request v7 puede poner los errores en dos lugares:
        // 1. error.response.data.errors (cuando hay respuesta parcial)
        // 2. error.response.errors (cuando no hay datos)
        try {
            let v_errores: unknown[] | undefined;

            // Primero intenta response.errors (caso más común)
            if (Array.isArray(error.response?.errors)) {
                v_errores = error.response.errors;
            } else {
                // Luego intenta response.data.errors
                const v_datos = error.response?.data;
                if (v_datos && typeof v_datos === "object") {
                    const v_erroresEnDatos = (v_datos as Record<string, unknown>).errors;
                    if (Array.isArray(v_erroresEnDatos)) {
                        v_errores = v_erroresEnDatos;
                    }
                }
            }

            if (!v_errores || v_errores.length === 0) {
                return undefined;
            }

            return v_errores.map((err: unknown) => {
                if (typeof err === "object" && err !== null) {
                    const v_objetoError = err as Record<string, unknown>;
                    return {
                        message: (v_objetoError.message as string) || "Error desconocido",
                        extensions: (v_objetoError.extensions as Record<string, unknown>) || undefined,
                    };
                }
                return { message: "Error desconocido" };
            });
        } catch {
            return undefined;
        }
    }

    /**
     * Obtener el código del error GraphQL (si está disponible)
     */
    private static getGraphQLErrorCode(
        graphQLErrors?: Array<{
            message: string;
            extensions?: Record<string, unknown>;
        }>,
    ): string | undefined {
        if (!graphQLErrors || graphQLErrors.length === 0) return undefined;
        const v_primerError = graphQLErrors[0];
        if (v_primerError.extensions && typeof v_primerError.extensions === "object") {
            return (v_primerError.extensions.code as string) || undefined;
        }
        return undefined;
    }

    /**
     * Extraer statusCode de originalError en extensions (usado por NestJS/Apollo)
     */
    private static getStatusCodeFromExtensions(
        graphQLErrors?: Array<{
            message: string;
            extensions?: Record<string, unknown>;
        }>,
    ): number | undefined {
        if (!graphQLErrors || graphQLErrors.length === 0) return undefined;
        const v_primerError = graphQLErrors[0];
        if (v_primerError.extensions && typeof v_primerError.extensions === "object") {
            const v_errorOriginal = v_primerError.extensions.originalError;
            if (v_errorOriginal && typeof v_errorOriginal === "object") {
                const v_codigoEstado = (v_errorOriginal as Record<string, unknown>).statusCode;
                if (typeof v_codigoEstado === "number") {
                    return v_codigoEstado;
                }
            }
        }
        return undefined;
    }

    /**
     * Determinar el tipo de error basado en el código HTTP y contexto
     */
    private static determineErrorType(error: unknown): TipoError {
        // Browser fetch errors preserve GraphQL metadata without being ClientError.
        const v_erroresNavegador =
            error && typeof error === "object"
                ? (error as { graphQLErrors?: { extensions?: { code?: string } }[] }).graphQLErrors
                : undefined;
        if (Array.isArray(v_erroresNavegador) && v_erroresNavegador.length) {
            const v_codigo = v_erroresNavegador[0]?.extensions?.code;
            if (v_codigo === "UNAUTHENTICATED") return TipoError.AUTH_ERROR;
            if (v_codigo === "FORBIDDEN") return TipoError.FORBIDDEN_ERROR;
            if (["VALIDATION_ERROR", "BAD_REQUEST", "BAD_USER_INPUT"].includes(v_codigo || ""))
                return TipoError.VALIDATION_ERROR;
            return TipoError.GRAPHQL_ERROR;
        }
        // Error de timeout (AbortError)
        if (error instanceof Error && error.name === "AbortError") {
            return TipoError.TIMEOUT_ERROR;
        }

        // Cliente error de graphql-request
        if (this.isClientError(error)) {
            // PRIMERO: Chequear errores GraphQL (tienen prioridad sobre HTTP status)
            const v_erroresGraphql = this.extractGraphQLErrors(error);
            const v_codigoError = this.getGraphQLErrorCode(v_erroresGraphql);

            if (v_codigoError === "UNAUTHENTICATED") {
                return TipoError.AUTH_ERROR;
            }
            if (v_codigoError === "FORBIDDEN") {
                return TipoError.FORBIDDEN_ERROR;
            }
            if (
                v_codigoError === "VALIDATION_ERROR" ||
                v_codigoError === "BAD_REQUEST" ||
                v_codigoError === "BAD_USER_INPUT"
            ) {
                return TipoError.VALIDATION_ERROR;
            }
            if (v_codigoError === "INTERNAL_SERVER_ERROR") {
                return TipoError.GRAPHQL_ERROR;
            }

            // Si hay errores GraphQL genéricos, es un error de GraphQL
            if (v_erroresGraphql && v_erroresGraphql.length > 0) {
                return TipoError.GRAPHQL_ERROR;
            }

            // SEGUNDO: Chequear status HTTP (solo si no hay errores GraphQL)
            const v_estado = error.response?.status;

            if (v_estado === 401) {
                return TipoError.AUTH_ERROR;
            }
            if (v_estado === 403) {
                return TipoError.FORBIDDEN_ERROR;
            }
            if (v_estado === 404) {
                return TipoError.NOT_FOUND_ERROR;
            }
            if (v_estado && v_estado >= 400 && v_estado < 500) {
                return TipoError.VALIDATION_ERROR;
            }
            if (v_estado === 500) {
                return TipoError.GRAPHQL_ERROR;
            }

            // Error desconocido de ClientError
            return TipoError.UNKNOWN_ERROR;
        }

        // Error de red normal
        if (error instanceof TypeError) {
            if (error.message.includes("fetch") || error.message.includes("network")) {
                return TipoError.NETWORK_ERROR;
            }
        }

        // Error del servidor (Error genérico)
        if (error instanceof Error) {
            return TipoError.UNKNOWN_ERROR;
        }

        return TipoError.UNKNOWN_ERROR;
    }

    /**
     * Obtener mensaje de error humanizado
     *
     * @param error El error capturado
     * @returns Un mensaje amigable para mostrar al usuario
     */
    static getUserMessage(error: unknown): string {
        if (error instanceof Error && error.name === "AdministrativeChangeCancelled")
            return "Operación cancelada. No se aplicaron cambios.";
        const v_tipo = this.determineErrorType(error);

        // Intentar obtener mensaje personalizado del ClientError
        if (this.isClientError(error)) {
            const v_erroresGraphql = this.extractGraphQLErrors(error);

            // Si hay errores GraphQL, usar el primer mensaje
            if (v_erroresGraphql && v_erroresGraphql.length > 0) {
                return v_erroresGraphql[0].message;
            }

            // Usar el mensaje del ClientError si existe
            if (error.message) {
                return error.message;
            }
        }

        // Mensajes por tipo de error
        switch (v_tipo) {
            case TipoError.AUTH_ERROR:
                return MENSAJES_ERROR.UNAUTHORIZED || "Las credenciales son inválidas.";

            case TipoError.FORBIDDEN_ERROR:
                return "No tienes permiso para acceder a este recurso.";

            case TipoError.NOT_FOUND_ERROR:
                return MENSAJES_ERROR.NOT_FOUND || "El recurso no fue encontrado.";

            case TipoError.VALIDATION_ERROR:
                return MENSAJES_ERROR.FORBIDDEN || "Los datos proporcionados no son válidos.";

            case TipoError.TIMEOUT_ERROR:
                return "La solicitud tardó demasiado tiempo. Intenta nuevamente.";

            case TipoError.NETWORK_ERROR:
                return MENSAJES_ERROR.NETWORK_ERROR || "No se puede conectar con el servidor.";

            case TipoError.GRAPHQL_ERROR:
                return MENSAJES_ERROR.SERVER_ERROR || "Error al procesar tu solicitud.";

            case TipoError.UNKNOWN_ERROR:
            default:
                if (error instanceof Error) {
                    return error.message || MENSAJES_ERROR.UNKNOWN_ERROR || "Ocurrió un error inesperado.";
                }
                return MENSAJES_ERROR.UNKNOWN_ERROR || "Ocurrió un error inesperado.";
        }
    }

    /**
     * Identificar y normalizar el error
     *
     * @param error El error capturado
     * @returns Información normalizada del error
     */
    static parseError(error: unknown): InfoError {
        const v_tipo = this.determineErrorType(error);
        const v_mensaje = this.getUserMessage(error);
        const v_info: InfoError = {
            type: v_tipo,
            message: v_mensaje,
            originalError: error,
        };

        if (this.isClientError(error)) {
            const v_erroresGraphql = this.extractGraphQLErrors(error);
            v_info.graphQLErrors = v_erroresGraphql;

            // Prioridad: statusCode del response HTTP > statusCode en extensions.originalError
            if (error.response?.status) {
                v_info.statusCode = error.response.status;
            } else {
                // Si no hay status HTTP, intentar extraer desde extensions.originalError.statusCode
                const v_estadoDesdeExtensiones = this.getStatusCodeFromExtensions(v_erroresGraphql);
                if (v_estadoDesdeExtensiones) {
                    v_info.statusCode = v_estadoDesdeExtensiones;
                }
            }
        } else if (error instanceof Error && error.name === "AbortError") {
            v_info.statusCode = 408; // Request Timeout
        }

        return v_info;
    }

    /**
     * Verificar si es error de autenticación
     */
    static isAuthError(error: unknown): boolean {
        return this.determineErrorType(error) === TipoError.AUTH_ERROR;
    }

    /**
     * Verificar si es error de validación
     */
    static isValidationError(error: unknown): boolean {
        return this.determineErrorType(error) === TipoError.VALIDATION_ERROR;
    }

    /**
     * Verificar si es error de red
     */
    static isNetworkError(error: unknown): boolean {
        return this.determineErrorType(error) === TipoError.NETWORK_ERROR;
    }

    /**
     * Verificar si es error de timeout
     */
    static isTimeoutError(error: unknown): boolean {
        return this.determineErrorType(error) === TipoError.TIMEOUT_ERROR;
    }

    /**
     * Verificar si es error GraphQL
     */
    static isGraphQLError(error: unknown): boolean {
        return this.determineErrorType(error) === TipoError.GRAPHQL_ERROR;
    }

    /**
     * Loguear error detallado (solo en desarrollo)
     */
    static log(error: unknown, context: string = ""): void {
        // No loguear en servidor
        if (typeof window === "undefined") return;

        // Solo en desarrollo
        const v_esDesarrollo = process.env.NODE_ENV === "development";
        if (!v_esDesarrollo) return;

        const v_infoError = this.parseError(error);

        console.group(`❌ [GraphQL Error] ${context}`);
        console.log("Tipo:", v_infoError.type);
        console.log("Mensaje:", v_infoError.message);
        console.log("Status:", v_infoError.statusCode);

        if (v_infoError.graphQLErrors) {
            console.table(v_infoError.graphQLErrors);
        }

        console.log("Error original:", v_infoError.originalError);
        console.groupEnd();
    }

    /**
     * Crear un AppError normalizado
     */
    static createAppError(
        type: TipoError,
        message: string,
        statusCode?: number,
        originalError?: unknown,
    ): ErrorApp {
        return new ErrorApp({
            type,
            message,
            statusCode,
            originalError,
        });
    }
}
