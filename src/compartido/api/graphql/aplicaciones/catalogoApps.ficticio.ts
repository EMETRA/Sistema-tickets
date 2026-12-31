import type { CatalogoApps } from "@/compartido/configuracion/catalogoApps";

/**
 * Catálogo dummy - CAMBIAAAAAAR
 */
export const CATALOGO_FICTICIO_APPS: CatalogoApps = {
    informatica: {
        meta: {
            id: "informatica",
            label: "INFORMÁTICA",
            title: "Aplicaciones de Informática",
            iconName: "network-wired-solid",
        },
        sections: {
            reportes: {
                meta: {
                    id: "reportes",
                    label: "REPORTES",
                    title: "Reportes",
                    iconName: "chart-bar-solid",
                },
                modules: [
                    {
                        id: "vivi-reportes",
                        label: "VIVI",
                        title: "Reportes de VIVI",
                        iconName: "chart-bar-solid",
                    },
                ],
            },
            soporte: {
                meta: {
                    id: "soporte",
                    label: "SOPORTE",
                    title: "Soporte",
                    iconName: "clipboard-list-solid",
                },
                modules: [
                    {
                        id: "apprem-soporte",
                        label: "APP REM",
                        title: "APP REM: soporte",
                        iconName: "clipboard-list-solid",
                    },
                ],
            },
            permisos: {
                meta: {
                    id: "permisos",
                    label: "PERMISOS",
                    title: "Permisos",
                    iconName: "user-solid",
                },
                modules: [
                    {
                        id: "mod06",
                        label: "MOD06",
                        title: "Asignación de permisos por usuario",
                        iconName: "layer-group-solid",
                    },
                ],
            },
            manuales: {
                meta: {
                    id: "manuales",
                    label: "MANUALES",
                    title: "Manuales",
                    iconName: "clipboard-solid",
                },
                modules: [
                    {
                        id: "mod07",
                        label: "MOD07",
                        title: "Visor de manuales de usuario | EMETRA",
                        iconName: "chart-bar-solid",
                    },
                ],
            },
        },
    },
    rrhh: {
        meta: {
            id: "rrhh",
            label: "RRHH",
            title: "Aplicaciones de Recursos Humanos",
            iconName: "people-group-solid",
        },
        sections: {
            formularios: {
                meta: {
                    id: "formularios",
                    label: "FORMULARIOS",
                    title: "Formularios",
                    iconName: "clipboard-list-solid",
                },
                modules: [
                    {
                        id: "rh-datos",
                        label: "RRHH",
                        title: "Actualización de datos del personal",
                        iconName: "clipboard-list-solid",
                    },
                    {
                        id: "mod04",
                        label: "MOD04",
                        title: "Formulario reporte de visa nóminas",
                        iconName: "layer-group-solid",
                    },
                    {
                        id: "mod05",
                        label: "MOD05",
                        title: "Reporte general RRHH - EMETRA",
                        iconName: "layer-group-solid",
                    },
                ],
            },
        },
    },
    recaudacion: {
        meta: {
            id: "recaudacion",
            label: "RECAUDACIÓN",
            title: "Aplicaciones de Recaudación",
            iconName: "chart-bar-solid",
        },
        sections: {
            procesos: {
                meta: {
                    id: "procesos",
                    label: "PROCESOS",
                    title: "Procesos",
                    iconName: "person-chalkboard-solid",
                },
                modules: [
                    {
                        id: "proc01",
                        label: "PROC01",
                        title: "Proceso de grabación unificada de remisiones de cámara LPR",
                        iconName: "chart-bar-solid",
                    },
                ],
            },
            proyectos: {
                meta: {
                    id: "proyectos",
                    label: "PROYECTOS",
                    title: "Proyectos",
                    iconName: "chart-bar-regular",
                },
                modules: [
                    {
                        id: "mod13",
                        label: "MOD13",
                        title: "Consulta de remisiones pendientes por nombre",
                        iconName: "chart-bar-solid",
                    },
                ],
            },
            consultas: {
                meta: {
                    id: "consultas",
                    label: "CONSULTAS",
                    title: "Consultas",
                    iconName: "magnifying-glass-solid",
                },
                modules: [
                    {
                        id: "consulta-vehiculos",
                        label: "CONSULTA VEHÍCULOS",
                        title: "Consulta de vehículos SAT",
                        iconName: "car-solid",
                    },
                ],
            },
        },
    },
    financiero: {
        meta: {
            id: "financiero",
            label: "FINANCIERO",
            title: "Aplicaciones de Financiero",
            iconName: "chart-simple-solid",
        },
        sections: {
            formularios: {
                meta: {
                    id: "formularios",
                    label: "FORMULARIOS",
                    title: "Formularios",
                    iconName: "clipboard-list-solid",
                },
                modules: [
                    {
                        id: "mod08",
                        label: "MOD08",
                        title: "Generador de Reportes Sistema Financiero - Recibos/Tickets anulados",
                        iconName: "clipboard-solid",
                    },
                ],
            },
        },
    },
    juridico: {
        meta: {
            id: "juridico",
            label: "JURÍDICO",
            title: "Aplicaciones de Jurídico",
            iconName: "clipboard-solid",
        },
        sections: {
            reportes: {
                meta: {
                    id: "reportes",
                    label: "REPORTES",
                    title: "Reportes",
                    iconName: "chart-pie-solid",
                },
                modules: [
                    {
                        id: "mod10",
                        label: "MOD10",
                        title: "Notificar documento",
                        iconName: "chart-bar-solid",
                    },
                ],
            },
        },
    },
    juzgado: {
        meta: {
            id: "juzgado",
            label: "JUZGADO",
            title: "Aplicaciones Juzgado",
            iconName: "clipboard-solid",
        },
        sections: {
            consultas: {
                meta: {
                    id: "consultas",
                    label: "CONSULTAS",
                    title: "Consultas",
                    iconName: "chart-bar-solid",
                },
                modules: [
                    {
                        id: "juz01",
                        label: "JUZ01",
                        title: "Consultar caso",
                        iconName: "chart-bar-solid",
                    },
                ],
            },
            reportes: {
                meta: { id: "reportes", label: "REPORTES", title: "Reportes", iconName: "chart-bar-solid" },
                modules: [
                    {
                        id: "juz02",
                        label: "JUZ02",
                        title: "Reimpresión de boletas de tránsito N",
                        iconName: "clipboard-solid",
                    },
                ],
            },
        },
    },
    // TODO [COM03-BACKEND]: entrada dummy; debe venir del catálogo real de backend.
    comunicacion: {
        meta: {
            id: "comunicacion",
            label: "COMUNICACIÓN",
            title: "Aplicaciones de Comunicación",
            iconName: "paper-plane-solid",
        },
        sections: {
            // Ruta definida en los criterios de aceptación: /home/comunicacion/contenido/noticias
            contenido: {
                meta: {
                    id: "contenido",
                    label: "CONTENIDO",
                    title: "Contenido",
                    iconName: "layer-group-solid",
                },
                modules: [
                    {
                        id: "noticias",
                        label: "NOTICIAS",
                        title: "Noticias",
                        iconName: "file-lines-regular",
                    },
                ],
            },
        },
    },
};
