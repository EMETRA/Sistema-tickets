import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { fn_confirmarCambioAdministrativo } from "@/compartido/api/confirmacionAdministrativa";
export class ErrorPlataforma extends Error {
    constructor(
        message: string,
        readonly status: number,
        readonly reference?: string,
        readonly code?: string,
    ) {
        super(message);
    }
}
export async function fn_consultarPlataforma<T>(path: string, init: RequestInit = {}): Promise<T> {
    const v_token = useAlmacenAutenticacion.getState().token;
    const v_encabezados = new Headers(init.headers);
    if (v_token) v_encabezados.set("Authorization", "Bearer " + v_token);
    if (init.body && !(init.body instanceof FormData)) v_encabezados.set("Content-Type", "application/json");
    const v_respuesta = await fetch("/api/platform" + path, {
        ...init,
        headers: v_encabezados,
        cache: "no-store",
        signal: init.signal || AbortSignal.timeout(45000),
    });
    if (!v_respuesta.ok) {
        const v_cuerpo = await v_respuesta.json().catch(() => ({}));
        throw new ErrorPlataforma(
            typeof v_cuerpo.message === "string"
                ? v_cuerpo.message
                : "No se pudo completar la operación. Conserva los datos e intenta nuevamente.",
            v_respuesta.status,
            v_cuerpo.referencia,
            v_cuerpo.codigo,
        );
    }
    if (v_respuesta.headers.get("content-type")?.includes("application/json")) return v_respuesta.json();
    if (
        !/^\/vivi-pmt\/casos\/[1-9]\d{0,18}\/evidencias\/[1-9]\d{0,18}$/.test(path) &&
        !/^\/boletas\/pdf\?/.test(path) &&
        !/^\/cct\/reportes\/pdf\?/.test(path) &&
        !/^\/cct\/reportes\/cepos\/pdf\?/.test(path) &&
        !/^\/transit-reprints\/N\/[1-9]\d{0,14}\/pdf$/.test(path) &&
        !/^\/files\/[-a-f0-9]+$/.test(path) &&
        !/^\/tickets\/[1-9]\d*\/files\/[1-9]\d*$/.test(path)
    )
        throw new ErrorPlataforma(
            "Tickets devolvió un formato inesperado. Conserva los datos y reintenta.",
            502,
        );
    return (await v_respuesta.blob()) as T;
}
const CLAVES = new Map<string, string>();
function fn_obtenerEstable(value: unknown): string {
    if (Array.isArray(value)) return "[" + value.map(fn_obtenerEstable).join(",") + "]";
    if (value && typeof value === "object")
        return (
            "{" +
            Object.keys(value)
                .sort()
                .map(
                    (k) => JSON.stringify(k) + ":" + fn_obtenerEstable((value as Record<string, unknown>)[k]),
                )
                .join(",") +
            "}"
        );
    return JSON.stringify(value);
}
async function fn_obtenerResumen(value: unknown) {
    return Array.from(
        new Uint8Array(
            await crypto.subtle.digest("SHA-256", new TextEncoder().encode(fn_obtenerEstable(value))),
        ),
    )
        .map((x) => x.toString(16).padStart(2, "0"))
        .join("");
}
/** Avisos de cambios guardados: la caché de consultas (platform/query) se actualiza al recibirlos. */
const OYENTES_MUTACION = new Set<(path: string) => void>();
export function fn_manejarMutacionPlataforma(listener: (path: string) => void) {
    OYENTES_MUTACION.add(listener);
    return () => void OYENTES_MUTACION.delete(listener);
}

export async function fn_ejecutarComandoPlataforma<T>(
    path: string,
    method: string,
    payload: Record<string, unknown>,
    admin: boolean,
    label: string,
    form?: FormData,
): Promise<T> {
    const v_clave = await fn_obtenerResumen({
        usuario: useAlmacenAutenticacion.getState().user?.id_usuario,
        path,
        method,
        payload,
    });
    let v_idSolicitud = CLAVES.get(v_clave);
    if (!v_idSolicitud) {
        const v_recordado = sessionStorage.getItem("tk-command-" + v_clave);
        v_idSolicitud = v_recordado || crypto.randomUUID();
        CLAVES.set(v_clave, v_idSolicitud);
        sessionStorage.setItem("tk-command-" + v_clave, v_idSolicitud);
    }
    const v_cuerpo = { ...payload, requestId: v_idSolicitud };
    let v_idConfirmacion: string | undefined;
    if (admin) {
        await fn_confirmarCambioAdministrativo(
            {
                label,
                onReview: async () => {
                    const v_respuesta = await fn_consultarPlataforma<{ id: string }>(
                        "/confirmations/review",
                        {
                            method: "POST",
                            body: JSON.stringify({ path, method, body: v_cuerpo }),
                        },
                    );
                    v_idConfirmacion = v_respuesta.id;
                },
                onConfirm: async () => {
                    await fn_consultarPlataforma("/confirmations/" + v_idConfirmacion + "/confirm", {
                        method: "POST",
                    });
                },
            },
            true,
        );
    }
    if (form) form.set("command", JSON.stringify(v_cuerpo));
    const v_resultado = await fn_consultarPlataforma<T>(path, {
        method,
        body: form || JSON.stringify(v_cuerpo),
        headers: v_idConfirmacion ? { "X-Ticket-Confirmation": v_idConfirmacion } : {},
    });
    CLAVES.delete(v_clave);
    sessionStorage.removeItem("tk-command-" + v_clave);
    OYENTES_MUTACION.forEach((listener) => listener(path));
    return v_resultado;
}
export async function fn_descargarPlataforma(path: string, name: string) {
    const v_blob = await fn_consultarPlataforma<Blob>(path),
        v_url = URL.createObjectURL(v_blob);
    const v_a = document.createElement("a");
    v_a.href = v_url;
    v_a.download = name;
    v_a.click();
    setTimeout(() => URL.revokeObjectURL(v_url), 10000);
}
