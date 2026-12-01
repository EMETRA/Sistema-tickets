/** Traducir errores de sesión sin devolver query, variables ni stack al navegador. */
export function fn_obtenerEstadoErrorGraphql(error: unknown): number {
    const v_e = error as {
        response?: {
            status?: number;
            errors?: {
                extensions?: { code?: string; status?: number; originalError?: { statusCode?: number } };
            }[];
        };
        message?: string;
    };
    const v_extensiones = v_e?.response?.errors?.[0]?.extensions;
    if (
        v_extensiones?.code === "UNAUTHENTICATED" ||
        v_extensiones?.originalError?.statusCode === 401 ||
        v_e?.response?.status === 401 ||
        /Unauthorized|No autorizado/.test(v_e?.message || "")
    )
        return 401;
    if (
        v_extensiones?.code === "FORBIDDEN" ||
        v_extensiones?.originalError?.statusCode === 403 ||
        v_e?.response?.status === 403
    )
        return 403;
    return 502;
}

/** Diagnóstico del servidor: solo códigos conocidos, nunca mensajes, URL, SQL o JWT. */
export function fn_obtenerDiagnosticoErrorGraphql(error: unknown) {
    const fn_obtenerRegistro = (value: unknown): Record<string, unknown> =>
        value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {};
    const v_raiz = fn_obtenerRegistro(error),
        v_respuesta = fn_obtenerRegistro(v_raiz.response);
    const v_errores = Array.isArray(v_respuesta.errors)
        ? v_respuesta.errors.slice(0, 20).map(fn_obtenerRegistro)
        : [];
    const v_graphqlConocido = new Set([
        "UNAUTHENTICATED",
        "FORBIDDEN",
        "GRAPHQL_VALIDATION_FAILED",
        "GRAPHQL_PARSE_FAILED",
        "BAD_USER_INPUT",
        "BAD_REQUEST",
        "INTERNAL_SERVER_ERROR",
        "SERVICE_UNAVAILABLE",
    ]);
    const v_transporteConocido = new Set([
        "ENOTFOUND",
        "EAI_AGAIN",
        "ETIMEDOUT",
        "ECONNREFUSED",
        "ECONNRESET",
        "EHOSTUNREACH",
        "ENETUNREACH",
        "UND_ERR_CONNECT_TIMEOUT",
        "UND_ERR_HEADERS_TIMEOUT",
        "UND_ERR_BODY_TIMEOUT",
        "CERT_HAS_EXPIRED",
        "DEPTH_ZERO_SELF_SIGNED_CERT",
        "SELF_SIGNED_CERT_IN_CHAIN",
        "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
        "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
        "ERR_TLS_CERT_ALTNAME_INVALID",
    ]);
    const v_codigosGraphql = [
        ...new Set(
            v_errores
                .map((e) => fn_obtenerRegistro(e.extensions).code)
                .filter((code): code is string => typeof code === "string" && v_graphqlConocido.has(code)),
        ),
    ];
    const v_codigosTransporte: string[] = [];
    let v_causa = v_raiz;
    for (let v_i = 0; v_i < 4; v_i++) {
        if (typeof v_causa.code === "string" && v_transporteConocido.has(v_causa.code))
            v_codigosTransporte.push(v_causa.code);
        v_causa = fn_obtenerRegistro(v_causa.cause);
    }
    const v_codigosOracle = [
        ...new Set(
            [v_raiz.message, ...v_errores.map((e) => e.message)]
                .filter((message): message is string => typeof message === "string")
                .flatMap((message) => message.match(/ORA-\d{5}/g) || []),
        ),
    ];
    const v_httpOrigen =
        typeof v_respuesta.status === "number" &&
        Number.isInteger(v_respuesta.status) &&
        v_respuesta.status >= 100 &&
        v_respuesta.status <= 599
            ? v_respuesta.status
            : null;
    const v_estado = fn_obtenerEstadoErrorGraphql(error);
    let v_tipoFallo = "NO_CLASIFICADO";
    if (v_estado === 401) v_tipoFallo = "SESION";
    else if (v_estado === 403) v_tipoFallo = "PERMISO";
    else if (v_codigosOracle.length) v_tipoFallo = "ORACLE";
    else if (
        v_raiz.name === "AbortError" ||
        v_raiz.name === "TimeoutError" ||
        v_codigosTransporte.some((code) => code.includes("TIMEOUT") || code === "ETIMEDOUT")
    )
        v_tipoFallo = "TIEMPO_AGOTADO";
    else if (v_codigosTransporte.some((code) => ["ENOTFOUND", "EAI_AGAIN"].includes(code)))
        v_tipoFallo = "DNS";
    else if (v_codigosTransporte.some((code) => /CERT|TLS|SIGNATURE/.test(code))) v_tipoFallo = "TLS";
    else if (v_codigosTransporte.length) v_tipoFallo = "CONEXION";
    else if (
        v_codigosGraphql.some((code) => ["GRAPHQL_VALIDATION_FAILED", "GRAPHQL_PARSE_FAILED"].includes(code))
    )
        v_tipoFallo = "CONTRATO_GRAPHQL";
    else if (v_raiz.message === "RESPUESTA_INICIO_INCOMPLETA") v_tipoFallo = "RESPUESTA_INCOMPLETA";
    else if (v_codigosGraphql.length) v_tipoFallo = "GRAPHQL";
    else if (v_httpOrigen !== null) v_tipoFallo = "HTTP";
    else if (v_raiz.name === "SyntaxError") v_tipoFallo = "RESPUESTA_NO_JSON";
    return {
        tipoFallo: v_tipoFallo,
        httpOrigen: v_httpOrigen,
        codigosGraphql: v_codigosGraphql,
        codigosTransporte: [...new Set(v_codigosTransporte)],
        codigosOracle: v_codigosOracle,
    };
}
