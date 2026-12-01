import type { CodigoErrorNoticiaCms } from "./tipos";

const CODIGOS: readonly CodigoErrorNoticiaCms[] = [
    "SLUG_IDIOMA_CONFLICT",
    "IDEMPOTENCY_CONFLICT",
    "NEWS_NOT_FOUND",
];

/** Permisos del README ("Noticias CMS", sección 2), p. ej. VIVI_NOTICIAS_PUBLICAR. */
const PERMISO = /\bVIVI_[A-Z_]+\b/;

/**
 * Error de la API de noticias.
 * - `codigo`: SLUG_IDIOMA_CONFLICT, IDEMPOTENCY_CONFLICT o NEWS_NOT_FOUND; null si no trae uno.
 * - `statusCode`: estado real del error (README: `errors[].extensions.originalError.statusCode`);
 *   null si no llegó (red, timeout).
 * - `permisoFaltante`: en un 403, el permiso que nombra el mensaje (p. ej. VIVI_NOTICIAS_PUBLICAR).
 */
export class ErrorNoticiaCms extends Error {
    readonly codigo: CodigoErrorNoticiaCms | null;
    readonly statusCode: number | null;
    readonly mensajes: string[];
    readonly permisoFaltante: string | null;

    constructor(codigo: CodigoErrorNoticiaCms | null, statusCode: number | null, mensajes: string[] = []) {
        super(mensajes[0] ?? codigo ?? "Error al guardar la noticia");
        this.name = "NoticiaCmsError";
        this.codigo = codigo;
        this.statusCode = statusCode;
        this.mensajes = mensajes;
        this.permisoFaltante =
            statusCode === 403 ? (mensajes.map((m) => PERMISO.exec(m)?.[0]).find(Boolean) ?? null) : null;
    }
}

type Registro = Record<string, unknown>;
const fn_esRegistro = (value: unknown): value is Registro => typeof value === "object" && value !== null;

/** `message` del cuerpo de error: texto o arreglo de textos. */
const fn_aTextos = (value: unknown): string[] => {
    if (typeof value === "string") return [value];
    if (Array.isArray(value)) return value.filter((m): m is string => typeof m === "string");
    return [];
};

/**
 * `extensions.code` de Nest/Apollo → estado HTTP, cuando el error no trae `statusCode`
 * (ERRORES_API.md, sección 1).
 */
const ESTADO_POR_CODIGO_APOLLO: Record<string, number> = {
    BAD_REQUEST: 400,
    BAD_USER_INPUT: 400,
    UNAUTHENTICATED: 401,
    FORBIDDEN: 403,
    INTERNAL_SERVER_ERROR: 500,
};

/** Busca un código conocido: valor exacto o contenido en un texto ("409 SLUG_IDIOMA_CONFLICT"). */
const fn_buscarCodigo = (textos: string[]): CodigoErrorNoticiaCms | null =>
    CODIGOS.find((codigo) => textos.some((texto) => texto === codigo || texto.includes(codigo))) ?? null;

/**
 * Convierte cualquier error del guardado en NoticiaCmsError.
 * README "Noticias CMS" (sección 5): GraphQL suele responder HTTP 200 con `errors`, y el estado
 * real va en `errors[].extensions.originalError.statusCode`. Se lee de `graphQLErrors`, que
 * graphqlRequestClient conserva en el error que lanza.
 * Del cuerpo se toman `statusCode`, `message` (texto o arreglo) y `error`. También se acepta
 * `extensions.response`. Si no hay `statusCode`, se deduce de `extensions.code`
 * (ERRORES_API.md, sección 1: "no asumas que todos los errores tienen el mismo `extensions`").
 */
export function fn_aNoticiaCmsError(error: unknown): ErrorNoticiaCms {
    if (error instanceof ErrorNoticiaCms) return error;

    const v_mensajeError = error instanceof Error ? error.message : String(error);
    if (fn_esRegistro(error) && typeof error.statusCode === "number") {
        const v_cuerpoError = fn_esRegistro(error.body) ? error.body : {};
        const v_mensajes = fn_aTextos(v_cuerpoError.message);
        return new ErrorNoticiaCms(
            fn_buscarCodigo([...fn_aTextos(v_cuerpoError.error), ...v_mensajes]),
            error.statusCode,
            v_mensajes.length ? v_mensajes : [v_mensajeError],
        );
    }
    const v_erroresGraphql =
        fn_esRegistro(error) && Array.isArray(error.graphQLErrors) ? error.graphQLErrors : [];
    const v_primero = fn_esRegistro(v_erroresGraphql[0]) ? v_erroresGraphql[0] : null;
    const v_extensiones = v_primero && fn_esRegistro(v_primero.extensions) ? v_primero.extensions : null;

    // graphqlRequestClient lanza Error('Unauthorized') cuando la respuesta HTTP es 401.
    if (!v_extensiones) {
        return new ErrorNoticiaCms(null, v_mensajeError === "Unauthorized" ? 401 : null, [v_mensajeError]);
    }

    const v_cuerpo = fn_esRegistro(v_extensiones.originalError)
        ? v_extensiones.originalError
        : fn_esRegistro(v_extensiones.response)
          ? v_extensiones.response
          : v_extensiones;

    const v_codigoApollo = typeof v_extensiones.code === "string" ? v_extensiones.code : "";
    const v_codigoEstado =
        typeof v_cuerpo.statusCode === "number"
            ? v_cuerpo.statusCode
            : typeof v_extensiones.statusCode === "number"
              ? v_extensiones.statusCode
              : (ESTADO_POR_CODIGO_APOLLO[v_codigoApollo] ?? null);
    const v_mensajes = fn_aTextos(v_cuerpo.message);
    const v_textos = [
        ...fn_aTextos(v_cuerpo.error),
        ...v_mensajes,
        ...fn_aTextos(v_extensiones.code),
        ...fn_aTextos(v_primero?.message),
    ];

    return new ErrorNoticiaCms(
        fn_buscarCodigo(v_textos),
        v_codigoEstado,
        v_mensajes.length > 0 ? v_mensajes : fn_aTextos(v_primero?.message),
    );
}
