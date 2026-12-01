"use client";
import { useRouter } from "next/navigation";
import { DetalleTicket } from "@/features/tickets/componentes/DetalleTicket";
export function VistaTicket({ ticketId, returnHref }: { ticketId: string; returnHref: string }) {
    const v_enrutador = useRouter();
    return (
        <DetalleTicket
            key={ticketId}
            ticketId={ticketId}
            isOpen
            presentation="page"
            returnHref={returnHref}
            onClose={() => v_enrutador.push(returnHref)}
        />
    );
}
