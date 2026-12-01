'use client';

import { useState, useCallback, useEffect } from 'react';
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import type { TicketAdjunto } from "@/features/tickets/servicios/graphql/tipos";

export function useObtenerAdjuntosTicket(initialTicketId?: string) {
    const [v_datos, fn_asignarDatos] = useState<TicketAdjunto[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_recargar = useCallback(async () => {
        // No hacer nada si no hay ticket ID
        if (!initialTicketId) return;

        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ ticketAttachments: TicketAdjunto[] }>(`/api/ticket/${initialTicketId}/attachments`);

            fn_asignarDatos(v_respuesta.ticketAttachments || []);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [initialTicketId]);

    // Auto-fetch cuando el ID del ticket cambie
    useEffect(() => {
        if (initialTicketId) {
            fn_recargar();
        }
    }, [initialTicketId, fn_recargar]);

    return { data: v_datos, loading: v_estaCargando, error: v_error, refetch: fn_recargar };
}
