import { notFound } from "next/navigation";
import { VistaTicket } from "@/features/tickets/pantallas/Tickets/VistaTicket";

export default async function PaginaTicket({
    params,
    searchParams,
}: {
    params: Promise<{ ticketId: string }>;
    searchParams: Promise<{ origen?: string }>;
}) {
    const { ticketId: v_idTicket } = await params;
    const { origen: v_origen } = await searchParams;
    if (!/^[1-9]\d*$/.test(v_idTicket) || !Number.isSafeInteger(Number(v_idTicket))) notFound();
    return (
        <VistaTicket
            ticketId={v_idTicket}
            returnHref={v_origen === "tickets" ? "/tickets" : "/mis-tickets"}
        />
    );
}
