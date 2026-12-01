export type AccionHistorial =
    "CREACION" | "ASIGNACION" | "TAGGED" | "EN_TRABAJO" | "CAMBIO_ESTADO" | "COMPLETADO";

export interface ElementoHistorial {
    user: string;
    ticketId: string;
    timestamp: string;
    action: AccionHistorial;
    ticketStatus?: string;
    assignedTo?: string;
    tag?: string;
}

export interface PropsMensajeHistorial {
    ticketId: string;
    className?: string;
    variant?: "timeline" | "table";
    actorNames?: Record<number, string>;
}
