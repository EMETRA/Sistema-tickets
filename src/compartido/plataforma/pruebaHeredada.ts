import { getOperationAST, Kind, parse, valueFromASTUntyped } from "graphql";
import { fn_confirmarCambioAdministrativo } from "@/compartido/api/confirmacionAdministrativa";
import { fn_consultarPlataforma } from "./cliente";
import { fn_obtenerEntornoPlataforma } from "./entorno";
const PENDIENTE = new Map<string, string>();
function fn_obtenerCanonico(value: unknown): string {
    if (value instanceof Date) return JSON.stringify(value.toISOString());
    if (Array.isArray(value)) return "[" + value.map(fn_obtenerCanonico).join(",") + "]";
    if (value && typeof value === "object")
        return (
            "{" +
            Object.keys(value)
                .sort()
                .map(
                    (k) =>
                        JSON.stringify(k) + ":" + fn_obtenerCanonico((value as Record<string, unknown>)[k]),
                )
                .join(",") +
            "}"
        );
    return JSON.stringify(value);
}
export function fn_completarHeredado(headers: Record<string, string>) {
    const v_id = headers["X-Ticket-Request-Id"];
    if (!v_id) return;
    for (const [v_clave, v_valor] of PENDIENTE)
        if (v_valor === v_id) {
            PENDIENTE.delete(v_clave);
            try {
                sessionStorage.removeItem("tk-legacy-" + v_clave);
            } catch {}
        }
}
export async function fn_obtenerPruebaHeredada(
    path: string,
    args: Record<string, unknown>,
    label: string,
): Promise<Record<string, string>> {
    const v_entorno = fn_obtenerEntornoPlataforma();
    if (!v_entorno) return {};
    const v_identidad = await import("@/compartido/estado/useAlmacenAutenticacion");
    const v_bytes = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(
            fn_obtenerCanonico({
                usuario: v_identidad.useAlmacenAutenticacion.getState().user?.id_usuario,
                path,
                args,
            }),
        ),
    );
    const v_clave = Array.from(new Uint8Array(v_bytes), (b) => b.toString(16).padStart(2, "0")).join("");
    let v_recordado: string | null = null;
    try {
        v_recordado = sessionStorage.getItem("tk-legacy-" + v_clave);
    } catch {}
    // El PDF se reconstruye por ID de resolución y el servicio reutiliza su fila.
    // Cada clic debe poder obtener una revisión nueva, aunque el intento anterior
    // quedara INCIERTO en la auditoría. Las demás mutaciones conservan su identidad.
    const v_esReintentoDocumento =
        /^\/legacy\/vivi\/juzgado\/resoluciones\/[1-9]\d{0,18}\/documento\/generar$/.test(path);
    const v_idSolicitud = v_esReintentoDocumento
        ? crypto.randomUUID()
        : PENDIENTE.get(v_clave) || v_recordado || crypto.randomUUID();
    PENDIENTE.set(v_clave, v_idSolicitud);
    try {
        sessionStorage.setItem("tk-legacy-" + v_clave, v_idSolicitud);
    } catch {}
    const v_cuerpo = { requestId: v_idSolicitud, args };
    let v_prueba = "";
    if (v_entorno.actor.admin) {
        await fn_confirmarCambioAdministrativo(
            {
                label,
                onReview: async () => {
                    v_prueba = (
                        await fn_consultarPlataforma<{ id: string }>("/confirmations/review", {
                            method: "POST",
                            body: JSON.stringify({
                                method: "POST",
                                path,
                                body: v_cuerpo,
                            }),
                        })
                    ).id;
                },
                onConfirm: async () => {
                    await fn_consultarPlataforma("/confirmations/" + v_prueba + "/confirm", {
                        method: "POST",
                    });
                },
            },
            true,
        );
    }
    return {
        "X-Ticket-Request-Id": v_idSolicitud,
        ...(v_prueba ? { "X-Ticket-Confirmation": v_prueba } : {}),
    };
}
export async function fn_obtenerPruebaGraphql(
    query: string,
    variables: Record<string, unknown>,
    label: string,
) {
    const v_operacion = getOperationAST(parse(query));
    if (v_operacion?.operation !== "mutation") return {};
    const v_campos = v_operacion.selectionSet.selections;
    if (v_campos.length !== 1 || v_campos[0].kind !== Kind.FIELD)
        throw new Error("Envía una acción por solicitud.");
    const v_campo = v_campos[0];
    if (["login", "logout", "refresh", "refreshToken"].includes(v_campo.name.value)) return {};
    const v_subidas = new Set(
        (v_operacion.variableDefinitions || [])
            .filter((def) => {
                let v_tipo = def.type;
                while (v_tipo.kind !== Kind.NAMED_TYPE) v_tipo = v_tipo.type;
                return v_tipo.name.value === "Upload";
            })
            .map((def) => def.variable.name.value),
    );
    const v_argumentos = Object.fromEntries(
        (v_campo.arguments || [])
            .filter(
                (a) =>
                    a.name.value !== "files" &&
                    !(a.value.kind === Kind.VARIABLE && v_subidas.has(a.value.name.value)),
            )
            .map((a) => [a.name.value, valueFromASTUntyped(a.value, variables)])
            .filter(([, v]) => v !== undefined),
    );
    return fn_obtenerPruebaHeredada("/graphql/" + v_campo.name.value, v_argumentos, label);
}
