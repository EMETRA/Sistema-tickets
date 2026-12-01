import { EstadoChip } from "@/features/tickets/componentes/ChipEstadoTicket/tipos";

/** Persona relacionada con un ticket (creador o responsable). */
export interface Usuario {
    id: string | number;
    name: string;
    avatarSrc?: string;
    initials?: string;
    department?: string;
}

/**
 * Información de un ticket en el sistema
 */
export interface Ticket {
    /**
     * ID único del ticket
     */
    id: string;
    code?: string;

    /**
     * Usuario que creó el ticket
     */
    user: Usuario;

    /**
     * Título del ticket
     */
    title: string;

    /**
     * Descripción del ticket
     */
    description: string;

    /**
     * Fecha del ticket (formato legible, ej: "Hoy, 17:24")
     */
    date: string;

    /**
     * Estado actual del ticket
     */
    status: {
        label: string;
        state: EstadoChip;
    };

    /**
     * Usuario asignado al ticket (null si no está asignado)
     */
    assignedTo?: Usuario | null;
}

/**
 * Props del componente TicketsTablePanel
 */
export interface PropsPanelTablaTickets {
    /**
     * Lista de tickets a mostrar en la tabla
     */
    tickets: Ticket[];

    /**
     * Callback cuando se confirma la cancelación definitiva de un ticket
     */
    onDelete?: (ticketId: string) => void | Promise<void>;

    /**
     * Callback para asignar/reasignar un ticket a un usuario
     */
    onAssign?: (ticketId: string, userId: string) => void | Promise<void>;

    /**
     * Callback cuando se exporta la tabla
     */
    onExport?: () => void;
    onRefresh?: () => void;
    onOpenTicket?: (ticketId: string) => void;

    /**
     * Indica si la tabla está en estado de carga
     */
    loading?: boolean;

    /**
     * Clase CSS adicional
     */
    className?: string;
    onTicketUpdated?: () => void;
}
