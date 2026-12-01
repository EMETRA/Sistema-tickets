import type { DatosContextoPlataforma } from "./types";
import { fn_obtenerNavegacionInicio } from "./navigation";

export const VISTAS_ESPACIO = [
    { id: "USUARIO", label: "Usuario" },
    { id: "TECNICO", label: "Técnico" },
    { id: "DESARROLLADOR", label: "Desarrollador" },
    { id: "DEVOPS", label: "DevOps" },
    { id: "ASIGNACION", label: "Asignación" },
    { id: "JEFATURA", label: "Jefatura" },
] as const;
export type VistaEspacio = (typeof VISTAS_ESPACIO)[number]["id"];
export type SeleccionVistaEspacio = VistaEspacio | "ACTUAL";

const COMUN = ["calendario", "metricas"];
export const SECCIONES_VISTA: Record<VistaEspacio, readonly string[]> = {
    USUARIO: [...COMUN, "solicitudes"],
    TECNICO: [...COMUN, "asignacion", "inventario", "red"],
    DESARROLLADOR: [...COMUN, "asignacion", "sistemas"],
    DEVOPS: [...COMUN, "asignacion", "sistemas", "infraestructura"],
    ASIGNACION: [...COMUN, "asignacion"],
    JEFATURA: [...COMUN, "organizacion", "solicitudes"],
};

export function fn_esVistaEspacio(value: string): value is VistaEspacio {
    return VISTAS_ESPACIO.some((view) => view.id === value);
}

/** Solo presentación: nunca sustituye el bootstrap ni el runtime de autorización. */
export function fn_obtenerPresentacionEspacio(
    source: DatosContextoPlataforma,
    selection: string,
): DatosContextoPlataforma {
    if (!source.actor.admin || !fn_esVistaEspacio(selection)) return source;
    const v_secciones = SECCIONES_VISTA[selection];
    return {
        ...source,
        actor: { ...source.actor, admin: false, mode: selection },
        definitions: Object.fromEntries(
            Object.entries(source.definitions).filter(([, definition]) =>
                v_secciones.includes(definition.group),
            ),
        ),
        capabilities: {
            ...source.capabilities,
            assign: source.capabilities.assign && selection === "ASIGNACION",
            attend: source.capabilities.attend && ["TECNICO", "DESARROLLADOR", "DEVOPS"].includes(selection),
            teamMetrics: source.capabilities.teamMetrics && selection === "JEFATURA",
            corporateAccess: false,
            audit: false,
            logs: source.capabilities.logs && selection === "DEVOPS",
        },
    };
}

export function fn_obtenerNavegacionVistaEspacio(source: DatosContextoPlataforma, selection: string) {
    const v_navegacion = fn_obtenerNavegacionInicio(fn_obtenerPresentacionEspacio(source, selection));
    if (!source.actor.admin || !fn_esVistaEspacio(selection)) return v_navegacion;
    const v_rutas = new Set(SECCIONES_VISTA[selection].map((id) => "/espacio/" + id));
    const fn_esVisible = (item: { path: string }) =>
        !item.path.startsWith("/espacio/") || v_rutas.has(item.path);
    return {
        primary: v_navegacion.primary.filter(fn_esVisible),
        secondary: v_navegacion.secondary.filter(fn_esVisible),
    };
}
