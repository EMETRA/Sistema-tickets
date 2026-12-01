import { getOperationAST, Kind, parse } from "graphql";

export type CambioAdministrativo = {
    label: string;
    detail?: string;
    onReview?: () => Promise<void>;
    onConfirm?: () => Promise<void>;
};
type Manejador = (change: CambioAdministrativo) => Promise<boolean>;
let fn_obtenerManejador: Manejador | undefined;

export class CambioAdministrativoCancelado extends Error {
    constructor() {
        super("Operación cancelada. No se aplicaron cambios.");
        this.name = "AdministrativeChangeCancelled";
    }
}
export function fn_registrarConfirmacionAdministrativa(next: Manejador) {
    fn_obtenerManejador = next;
    return () => {
        if (fn_obtenerManejador === next) fn_obtenerManejador = undefined;
    };
}

const ETIQUETAS: Record<string, string> = {
    createTicket: "Crear un ticket",
    updateTicket: "Actualizar un ticket",
    deleteTicket: "Eliminar un ticket",
    guardarNoticiaCms: "Guardar o publicar una noticia",
    createModule: "Crear un módulo",
    createRol: "Crear un rol",
    updateRol: "Actualizar un rol",
    guardarFuncionesPorUsuario: "Guardar las funciones de un usuario en una aplicación",
    copiarFuncionesPorUsuario: "Agregar al destino los permisos del usuario origen en todas sus aplicaciones",
    assignPermission: "Modificar permisos",
    saveWeeklyReport: "Guardar un reporte semanal",
    sendEmailNotification: "Enviar una notificación",
    addTagToTicket: "Agregar una etiqueta al ticket",
    removeTagFromTicket: "Quitar una etiqueta del ticket",
    sendTicketMessage: "Enviar un comentario al ticket",
};

export function fn_describirCambioGraphql(
    query: string,
    variables?: Record<string, unknown>,
): CambioAdministrativo | null {
    const v_operacion = getOperationAST(parse(query));
    if (v_operacion?.operation !== "mutation") return null;
    const v_campo = v_operacion.selectionSet.selections.find(
        (selection) =>
            selection.kind === Kind.FIELD &&
            !["login", "logout", "refreshToken", "refresh"].includes(selection.name.value),
    );
    const v_nombre = v_campo?.kind === Kind.FIELD ? v_campo.name.value : "";
    if (!v_nombre) return null;
    const v_entrada = variables?.input as Record<string, unknown> | undefined;
    const v_descripcion = v_entrada?.titulo ?? v_entrada?.nombre;
    return {
        label:
            v_nombre === "updateTicket" && v_entrada?.estadoId === 4
                ? "Cancelar un ticket conservando su historial"
                : ETIQUETAS[v_nombre] || "Aplicar cambios en la aplicación",
        detail: typeof v_descripcion === "string" ? v_descripcion.trim().slice(0, 160) : undefined,
    };
}

/** A UX control, not authorization: the API still validates identity and permissions. */
export async function fn_confirmarCambioAdministrativo(
    change: CambioAdministrativo | null,
    required = false,
) {
    if (!change || typeof window === "undefined") return;
    const { useAlmacenAutenticacion } = await import("@/compartido/estado/useAlmacenAutenticacion");
    const v_sesion = useAlmacenAutenticacion.getState();
    if ((!required && v_sesion.getRole() !== "ADMINISTRADOR") || !v_sesion.token) return;
    const v_token = v_sesion.token;
    if (!fn_obtenerManejador) throw new CambioAdministrativoCancelado();
    const v_estaConfirmado = await fn_obtenerManejador(change);
    if (!v_estaConfirmado || useAlmacenAutenticacion.getState().token !== v_token)
        throw new CambioAdministrativoCancelado();
}

export function fn_describirCambioRest(url: string, options?: RequestInit): CambioAdministrativo | null {
    const v_metodo = (options?.method || "GET").toUpperCase();
    if (["GET", "HEAD", "OPTIONS"].includes(v_metodo)) return null;
    // MOD06 recibe los filtros de esta consulta de permisos en el cuerpo POST.
    if (url === "/api/MOD06/permisos" && v_metodo === "POST") return null;
    // Session operations and staging media are outside the final business action.
    if (
        /^\/api\/(?:auth(?:\/|$)|login(?:\/|$)|logout(?:\/|$)|refresh(?:\/|$))/.test(url) ||
        /\/(?:resources|recursos)(?:[/?]|$)/.test(url)
    )
        return null;
    if (url === "/api/graphql" && typeof options?.body === "string") {
        const v_cuerpo = JSON.parse(options.body) as {
            query: string;
            variables?: Record<string, unknown>;
        };
        return fn_describirCambioGraphql(v_cuerpo.query, v_cuerpo.variables);
    }
    return {
        label:
            v_metodo === "DELETE"
                ? "Eliminar o cancelar un registro"
                : "Guardar los cambios de la aplicación",
    };
}
