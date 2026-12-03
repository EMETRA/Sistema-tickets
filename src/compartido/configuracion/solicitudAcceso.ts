import type { ValoresInicialesTicket } from "@/compartido/estado/useDialogoCrearTicket";

/**
 * Ticket para pedir acceso a una aplicación. Reemplaza la sección «Solicitudes de acceso», que solo
 * gestiona administración. El área es «Desarrollador» de DEPARTAMENTOS_TICKET (valor "2"), que
 * gestiona los sistemas institucionales; una prueba comprueba que siguen coincidiendo.
 */
export const VALORES_SOLICITUD_ACCESO: ValoresInicialesTicket = {
    subject: "Solicitud de acceso a una aplicación",
    departmentId: "2",
    description: [
        "Necesito acceso a una aplicación institucional.",
        "",
        "- Aplicación:",
        "- Módulos o funciones que necesito:",
        "- Para qué lo necesito:",
    ].join("\n"),
};
