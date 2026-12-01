'use client';

/**
 * Hook useGetTicketMessages
 *
 * Flujo:
 * 1. Hook llama a fetch('/api/ticket/{id}/messages')
 * 2. Route handler ejecuta GET_TICKET_MESSAGES_QUERY en servidor
 * 3. Hook retorna { data, loading, error, refetch }
 */

import { useState, useCallback, useEffect } from 'react';
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import { type MensajeChatTicket } from "@/features/tickets/servicios/graphql/tipos";

/**
 * Hook para obtener los mensajes del chat de un ticket específico
 * @param initialTicketId ID del ticket (string)
 * @returns { data, loading, error, refetch }
 */
export function useObtenerMensajesTicket(initialTicketId?: string) {
    const [v_datos, fn_asignarDatos] = useState<MensajeChatTicket[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_recargar = useCallback(async () => {
        if (!initialTicketId) return;

        // Si ya hay datos, no mostrar loading (silent refresh)
        if (v_datos.length === 0) fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ ticketMessages: MensajeChatTicket[] }>(`/api/ticket/${initialTicketId}/messages`);
            
            fn_asignarDatos(v_respuesta.ticketMessages || []);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [initialTicketId, v_datos.length]);

    // Auto-fetch cuando el ID del ticket cambia
    useEffect(() => {
        if (initialTicketId) {
            fn_recargar();
        }
    }, [fn_recargar, initialTicketId]);

    return { data: v_datos, loading: v_estaCargando, error: v_error, refetch: fn_recargar };
}
