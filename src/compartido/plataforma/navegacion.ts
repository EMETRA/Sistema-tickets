import type { DatosContextoPlataforma } from "./tipos";
export const SECCIONES_PLATAFORMA = [
    {
        id: "busqueda",
        label: "Buscar registros",
        iconName: "magnifying-glass-solid",
    },
    { id: "asignacion", label: "Bandeja de tickets", iconName: "ticket-solid" },
    { id: "calendario", label: "Calendario", iconName: "calendar-week-solid" },
    { id: "metricas", label: "Métricas", iconName: "chart-pie-solid" },
    { id: "inventario", label: "Activos y mantenimiento", iconName: "desktop-solid" },
    { id: "red", label: "Red y cableado", iconName: "network-wired-solid" },
    { id: "sistemas", label: "Aplicaciones y sistemas", iconName: "window" },
    {
        id: "infraestructura",
        label: "Servidores",
        iconName: "layer-group-solid",
    },
    {
        id: "solicitudes",
        label: "Solicitudes de acceso",
        iconName: "user-lock-solid",
    },
    {
        id: "organizacion",
        label: "Personal y equipos",
        iconName: "people-group-solid",
    },
    {
        id: "accesos",
        label: "Personas y accesos",
        iconName: "user-lock-solid",
    },
    {
        id: "auditoria",
        label: "Trazabilidad",
        iconName: "clock-rotate-left-solid",
    },
];
export function fn_obtenerSeccionesPlataforma(data: DatosContextoPlataforma) {
    return SECCIONES_PLATAFORMA.filter((s) => {
        if (["calendario", "metricas", "busqueda"].includes(s.id)) return true;
        // Sin asignar ni atender, la bandeja solo lista los tickets propios: es «Mis solicitudes».
        if (s.id === "asignacion")
            return data.actor.admin || data.capabilities.assign || data.capabilities.attend;
        if (s.id === "accesos") return data.actor.admin || data.capabilities.corporateAccess;
        if (s.id === "auditoria") return data.capabilities.audit;
        // Las solicitudes de acceso las atiende administración; el resto pide acceso con un ticket.
        if (s.id === "solicitudes") return data.actor.admin && !!data.definitions.solicitudes;
        return Object.values(data.definitions).some((d) => d.group === s.id);
    });
}

/** Navegación principal de las pantallas aprobadas; el resto sigue accesible. */
export function fn_obtenerNavegacionInicio(data: DatosContextoPlataforma) {
    const v_disponible = fn_obtenerSeccionesPlataforma(data);
    const fn_obtenerSeccion = (id: string, label?: string) => {
        const v_elemento = v_disponible.find((s) => s.id === id);
        return v_elemento
            ? [
                  {
                      path: "/espacio/" + id,
                      label: label || v_elemento.label,
                      iconName: v_elemento.iconName,
                  },
              ]
            : [];
    };
    const v_inicio = { path: "/home", label: "Inicio", iconName: "house-solid" };
    const v_mio = {
        path: "/mis-tickets",
        label: "Mis tickets",
        iconName: "ticket-solid",
    };
    const v_apps = {
        path: "/aplicaciones",
        label: "Aplicaciones",
        iconName: "table-cells-large-solid",
    };
    const v_calendario = fn_obtenerSeccion("calendario");
    const v_metricas = fn_obtenerSeccion(
        "metricas",
        data.capabilities.teamMetrics ? "Métricas" : "Mis métricas",
    );
    const v_modo = data.actor.mode;
    const v_primario = data.actor.admin
        ? [
              v_inicio,
              ...fn_obtenerSeccion("asignacion", "Asignación"),
              v_mio,
              ...v_calendario,
              v_apps,
              ...fn_obtenerSeccion("accesos", "Personas y accesos"),
              ...v_metricas,
              ...fn_obtenerSeccion("auditoria"),
          ]
        : v_modo === "TECNICO"
          ? [
                v_inicio,
                ...fn_obtenerSeccion("asignacion", "Mis asignados"),
                ...v_calendario,
                ...fn_obtenerSeccion("inventario"),
                ...fn_obtenerSeccion("red"),
                v_apps,
                ...v_metricas,
            ]
          : ["DESARROLLADOR", "DEVOPS"].includes(v_modo)
            ? [
                  v_inicio,
                  ...fn_obtenerSeccion("asignacion", "Mis asignados"),
                  ...v_calendario,
                  ...fn_obtenerSeccion("sistemas", "Mis sistemas"),
                  ...(v_modo === "DEVOPS" ? fn_obtenerSeccion("infraestructura") : []),
                  ...v_metricas,
                  v_apps,
              ]
            : v_modo === "ASIGNACION"
              ? [
                    v_inicio,
                    ...fn_obtenerSeccion("asignacion", "Asignación"),
                    v_mio,
                    ...v_calendario,
                    v_apps,
                    ...v_metricas,
                ]
              : v_modo === "JEFATURA"
                ? [
                      v_inicio,
                      v_mio,
                      ...fn_obtenerSeccion("organizacion", "Mi equipo"),
                      ...v_calendario,
                      v_apps,
                      ...fn_obtenerSeccion("solicitudes"),
                      ...v_metricas,
                  ]
                : [v_inicio, v_mio, ...v_calendario, v_apps, ...v_metricas];
    const v_secundario = v_disponible
        .filter((s) => !v_primario.some((p) => p.path === "/espacio/" + s.id))
        .map((s) => ({
            path: "/espacio/" + s.id,
            label: s.label,
            iconName: s.iconName,
        }));
    return { primary: v_primario, secondary: v_secundario };
}
