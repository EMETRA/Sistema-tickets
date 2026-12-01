import {
    fn_obtenerPruebaGraphql,
    fn_obtenerPruebaHeredada,
    fn_completarHeredado,
} from "@/compartido/plataforma/pruebaHeredada";
import { fn_obtenerEntornoPlataforma } from "@/compartido/plataforma/entorno";
import { GraphQLClient } from "graphql-request";
import { ManejadorError } from "./errores";
import { LIMITE_TIEMPO_GRAPHQL_MS, fn_obtenerEndpointGraphql } from "@/compartido/api/config/entorno";
import {
    fn_confirmarCambioAdministrativo,
    fn_describirCambioGraphql,
    fn_describirCambioRest,
    CambioAdministrativoCancelado,
} from "@/compartido/api/confirmacionAdministrativa";

/**
 * Si hay sesión activa y el backend responde 401/UNAUTHENTICATED,
 * limpia estado y redirige a login. No hace nada si aún no hay token
 * (p.ej. fallo de login).
 */
function fn_manejarFalloAutenticacionCliente() {
    if (typeof window === "undefined") return;

    void import("@/compartido/estado/useAlmacenAutenticacion").then(
        ({ useAlmacenAutenticacion: useAuthStore }) => {
            const { token: v_token, logout: fn_cerrarSesion } = useAuthStore.getState();
            if (v_token) fn_cerrarSesion();
        },
    );
}

/**
 * Crear cliente GraphQL configurado
 */
function fn_crearClienteGraphql(): GraphQLClient {
    const v_endpointGraphql = fn_obtenerEndpointGraphql();

    const v_cliente = new GraphQLClient(v_endpointGraphql, {
        headers: {
            "Content-Type": "application/json",
        },
    });

    return v_cliente;
}

// Instancia única del cliente
let v_clienteGraphql: GraphQLClient | null = null;

/**
 * Obtener instancia del cliente GraphQL
 */
export function fn_obtenerClienteGraphql(): GraphQLClient {
    if (!v_clienteGraphql) {
        v_clienteGraphql = fn_crearClienteGraphql();
    }

    return v_clienteGraphql;
}

/**
 * Error de GraphQL tal como lo devuelve el servidor (`errors[]` de la respuesta).
 */
export interface ErrorRespuestaGraphql {
    message: string;
    extensions?: Record<string, unknown>;
}

/**
 * Error que lanza graphqlRequestClient cuando la respuesta trae `errors`.
 * Es un Error normal (mismo mensaje que antes) que además conserva la lista original en
 * `graphQLErrors`, para que un módulo pueda leer su código (p. ej. COM-03 lee
 * `extensions.originalError`). Quien no lo usa no nota ningún cambio.
 */
export type ErrorClienteGraphql = Error & {
    graphQLErrors: ErrorRespuestaGraphql[];
};

function fn_aErrorClienteGraphql(errors: ErrorRespuestaGraphql[]): ErrorClienteGraphql {
    return Object.assign(new Error(errors[0]?.message), {
        graphQLErrors: errors,
    });
}

/**
 * Interfaz de opciones para graphqlRequest
 */
export interface OpcionesSolicitudGraphql {
    variables?: Record<string, unknown>;
    files?: File[];
    fileMap?: Record<string, string[]>;
    onProgress?: (percent: number) => void;
}

/**
 * Función para hacer requests GraphQL desde Route Handlers
 * El token se obtiene automáticamente del header Authorization
 *
 * @template TData - Tipo de datos de la respuesta
 * @param query - Query o mutation en formato string
 * @param options - Opciones: variables
 * @returns Promesa con los datos de la respuesta
 *
 * Nota: Solo funciona en Route Handlers (servidor)
 * Para cliente, usa graphqlRequestClient()
 *
 * Ejemplo:
 * ```tsx
 * export async function GET(request: NextRequest) {
 *     const result = await graphqlRequest<MyType>(QUERY);
 *     return NextResponse.json(result);
 * }
 * ```
 */
export async function fn_solicitarGraphql<TData = Record<string, unknown>>(
    query: string,
    options?: OpcionesSolicitudGraphql,
): Promise<TData> {
    try {
        const v_endpointGraphql = fn_obtenerEndpointGraphql();

        // Obtener token del header Authorization (en Route Handler)
        // Import dinámico para evitar marcar el módulo como Server Component
        const { headers: fn_obtenerEncabezados } = await import("next/headers");
        const v_listaEncabezados = await fn_obtenerEncabezados();
        const v_autorizacion = v_listaEncabezados.get("Authorization");

        // Crear instancia nueva del cliente con headers específicos
        const v_cliente = new GraphQLClient(v_endpointGraphql, {
            headers: {
                "Content-Type": "application/json",
                ...(v_autorizacion && { Authorization: v_autorizacion }),
                ...Object.fromEntries(
                    ["x-ticket-request-id", "x-ticket-confirmation"]
                        .map((name) => [name, v_listaEncabezados.get(name)])
                        .filter(([, value]) => value),
                ),
            },
        });

        // Realizar request con timeout
        const v_controlador = new AbortController();
        const v_idLimiteTiempo = setTimeout(() => v_controlador.abort(), LIMITE_TIEMPO_GRAPHQL_MS);

        try {
            const v_datos = await v_cliente.request<TData>({
                document: query,
                variables: options?.variables ?? {},
                signal: v_controlador.signal,
            });
            return v_datos;
        } finally {
            clearTimeout(v_idLimiteTiempo);
        }
    } catch (error: unknown) {
        // Loguear error
        ManejadorError.log(error, "graphqlRequest");
        throw error;
    }
}

/**
 * Función para hacer requests GraphQL desde cliente
 * El token se obtiene automáticamente de Zustand
 *
 * @template TData - Tipo de datos de la respuesta
 * @param query - Query o mutation en formato string
 * @param options - Opciones: variables
 * @returns Promesa con los datos de la respuesta
 *
 * Nota: Solo funciona en cliente (useClient)
 * Para Route Handlers, usa graphqlRequest()
 *
 * Ejemplo:
 * ```tsx
 * const { data } = await graphqlRequestClient<MyType>(QUERY);
 * ```
 */

export async function fn_obtenerClienteSolicitudGraphql<
    TData extends Record<string, unknown> = Record<string, unknown>,
>(query: string, options?: OpcionesSolicitudGraphql): Promise<TData> {
    try {
        const v_endpointGraphql = "/api/graphql";
        const { useAlmacenAutenticacion } = await import("@/compartido/estado/useAlmacenAutenticacion");
        const v_token = useAlmacenAutenticacion.getState().token;

        const v_archivos = options?.files ?? [];
        const v_variables = options?.variables ?? {};

        const v_cambio = fn_describirCambioGraphql(query, v_variables);
        const v_encabezadosPrueba = await fn_obtenerPruebaGraphql(
            query,
            v_variables,
            v_cambio?.label || "Aplicar cambios",
        );
        if (!fn_obtenerEntornoPlataforma()) await fn_confirmarCambioAdministrativo(v_cambio);

        if (v_archivos.length > 0) {
            // Use XHR for real upload progress
            return new Promise((resolve, reject) => {
                const v_mapa: Record<string, string[]> = options?.fileMap ?? {};

                if (!options?.fileMap) {
                    v_archivos.forEach((_, i) => {
                        v_mapa[String(i)] = [`variables.files.${i}`];
                    });
                }
                const v_datosFormulario = new FormData();
                v_datosFormulario.append(
                    "operations",
                    JSON.stringify({
                        query,
                        variables: options?.fileMap
                            ? { ...v_variables } // variables already has null placeholders
                            : { ...v_variables, files: v_archivos.map(() => null) },
                    }),
                );
                v_datosFormulario.append("map", JSON.stringify(v_mapa));
                v_archivos.forEach((file, i) => {
                    v_datosFormulario.append(String(i), file);
                });

                const v_xhr = new XMLHttpRequest();
                v_xhr.open("POST", v_endpointGraphql);

                if (v_token) v_xhr.setRequestHeader("Authorization", `Bearer ${v_token}`);
                v_xhr.setRequestHeader("apollo-require-preflight", "true");
                for (const [v_nombre, v_valor] of Object.entries(v_encabezadosPrueba))
                    v_xhr.setRequestHeader(v_nombre, v_valor);

                v_xhr.upload.onprogress = (event) => {
                    if (event.lengthComputable) {
                        const v_porcentaje = Math.round((event.loaded / event.total) * 100);
                        options?.onProgress?.(v_porcentaje);
                    }
                };

                v_xhr.onload = () => {
                    try {
                        if (v_xhr.status === 401) {
                            fn_manejarFalloAutenticacionCliente();
                            reject(new Error("Unauthorized"));
                            return;
                        }
                        const v_json = JSON.parse(v_xhr.responseText);
                        if (v_json.errors) {
                            const v_codigo = v_json.errors[0]?.extensions?.code;
                            if (v_codigo === "UNAUTHENTICATED") {
                                fn_manejarFalloAutenticacionCliente();
                            }
                            reject(fn_aErrorClienteGraphql(v_json.errors));
                        } else {
                            fn_completarHeredado(v_encabezadosPrueba);
                            resolve(v_json.data as TData);
                        }
                    } catch {
                        reject(new Error("Failed to parse response"));
                    }
                };

                v_xhr.onerror = () => reject(new Error("Network error"));
                v_xhr.ontimeout = () => reject(new Error("Request timeout"));
                v_xhr.timeout = LIMITE_TIEMPO_GRAPHQL_MS;

                v_xhr.send(v_datosFormulario);
            });
        }

        // Regular fetch for non-file requests
        const v_controlador = new AbortController();
        const v_idLimiteTiempo = setTimeout(() => v_controlador.abort(), LIMITE_TIEMPO_GRAPHQL_MS);

        let v_respuesta: Response;
        try {
            v_respuesta = await fetch(v_endpointGraphql, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(v_token && { Authorization: `Bearer ${v_token}` }),
                    ...v_encabezadosPrueba,
                },
                body: JSON.stringify({ query, variables: v_variables }),
                signal: v_controlador.signal,
            });
        } finally {
            clearTimeout(v_idLimiteTiempo);
        }

        if (v_respuesta.status === 401) {
            fn_manejarFalloAutenticacionCliente();
            throw new Error("Unauthorized");
        }

        const v_json = await v_respuesta.json();

        if (v_json.errors) {
            const v_codigo = v_json.errors[0]?.extensions?.code;
            if (v_codigo === "UNAUTHENTICATED") {
                fn_manejarFalloAutenticacionCliente();
            }
            throw fn_aErrorClienteGraphql(v_json.errors);
        }

        fn_completarHeredado(v_encabezadosPrueba);
        return v_json.data as TData;
    } catch (error: unknown) {
        if (!(error instanceof CambioAdministrativoCancelado))
            ManejadorError.log(error, "graphqlRequestClient");
        throw error;
    }
}
/**
 * Función para hacer requests REST con autenticación automática (Cliente)
 * El token se obtiene automáticamente de Zustand
 *
 * @template TData - Tipo de datos de la respuesta
 * @param url - URL del endpoint (ej: '/api/usuario')
 * @param options - Opciones: body, method, etc.
 * @returns Promesa con los datos parseados de la respuesta
 *
 * Nota: Solo funciona en cliente (useClient)
 * El token se agrega automáticamente al header Authorization
 *
 * Ejemplo:
 * ```tsx
 * const data = await apiFetch<{usuario: UsuarioPerfil}>('/api/usuario');
 * ```
 */
export async function fn_consultarApi<TData = Record<string, unknown>>(
    url: string,
    sentToken?: string,
    options?: RequestInit,
): Promise<TData> {
    try {
        const v_limiteTiempoMs = 30000; // Default timeout

        // Obtener token de Zustand
        const { useAlmacenAutenticacion } = await import("@/compartido/estado/useAlmacenAutenticacion");
        const v_token = sentToken || useAlmacenAutenticacion.getState().token;

        const v_cambioRest = fn_describirCambioRest(url, options);
        let v_encabezadosPrueba: Record<string, string> = {};
        if (
            v_cambioRest &&
            fn_obtenerEntornoPlataforma() &&
            url.startsWith("/api/JUZ01/") &&
            (options?.method || "GET").toUpperCase() === "POST"
        )
            v_encabezadosPrueba = await fn_obtenerPruebaHeredada(
                "/legacy/vivi/juzgado/" + url.slice("/api/JUZ01/".length),
                {},
                v_cambioRest.label,
            );
        else if (
            v_cambioRest &&
            fn_obtenerEntornoPlataforma() &&
            url === "/api/graphql" &&
            typeof options?.body === "string"
        ) {
            const v_solicitud = JSON.parse(options.body);
            v_encabezadosPrueba = await fn_obtenerPruebaGraphql(
                v_solicitud.query,
                v_solicitud.variables || {},
                v_cambioRest.label,
            );
        } else await fn_confirmarCambioAdministrativo(v_cambioRest);

        // Preparar headers con token si está disponible
        const v_encabezados = new Headers(options?.headers || {});
        for (const [v_nombre, v_valor] of Object.entries(v_encabezadosPrueba))
            v_encabezados.set(v_nombre, v_valor);

        if (v_token) {
            v_encabezados.set("Authorization", `Bearer ${v_token}`);
        }

        if (!v_encabezados.has("Content-Type") && options?.body && !(options.body instanceof FormData)) {
            v_encabezados.set("Content-Type", "application/json");
        }

        // Realizar request con timeout
        const v_controlador = new AbortController();
        const v_idLimiteTiempo = setTimeout(() => v_controlador.abort(), v_limiteTiempoMs);

        try {
            const v_respuesta = await fetch(url, {
                ...options,
                headers: v_encabezados,
                credentials: "include", // Incluir cookies si existen
                signal: v_controlador.signal,
            });

            clearTimeout(v_idLimiteTiempo);

            if (v_respuesta.status === 401) {
                fn_manejarFalloAutenticacionCliente();
                throw new Error("HTTP error! status: 401");
            }

            if (!v_respuesta.ok) {
                const v_cuerpo = (await v_respuesta.json().catch(() => ({}))) as {
                    message?: string | string[];
                    error?: string;
                };
                const v_mensajes = Array.isArray(v_cuerpo.message)
                    ? v_cuerpo.message
                    : [v_cuerpo.message || v_cuerpo.error || `HTTP ${v_respuesta.status}`];
                throw Object.assign(new Error(v_mensajes.join(" ")), {
                    statusCode: v_respuesta.status,
                    body: v_cuerpo,
                });
            }

            const v_datos = (await v_respuesta.json()) as TData;
            fn_completarHeredado(v_encabezadosPrueba);
            return v_datos;
        } catch (error) {
            clearTimeout(v_idLimiteTiempo);
            throw error;
        }
    } catch (error: unknown) {
        // Loguear error
        if (!(error instanceof CambioAdministrativoCancelado)) ManejadorError.log(error, "apiFetch");
        throw error;
    }
}

export default fn_obtenerClienteGraphql;
