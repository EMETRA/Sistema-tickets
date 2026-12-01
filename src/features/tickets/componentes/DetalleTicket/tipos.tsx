import { PropsArchivo } from "@/components/atoms/Archivo";

export interface DetalleTicket {
    name: string;
    status: "created" | "assigned" | "in_progress" | "resolved" | "canceled";
    description: string;
    files: Pick<PropsArchivo, "id" | "name">[];
}

export interface PropsDetalleTicket {
    ticketId: string;
    isOpen: boolean;
    onClose: () => void;
    onTicketUpdated?: () => void;
    presentation?: "dialog" | "page";
    returnHref?: string;
}
