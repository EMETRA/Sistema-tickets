'use client';

import { useState, useCallback, useEffect } from 'react';
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import type { Ticket } from "@/features/tickets/servicios/graphql/tipos";

export function useObtenerTicketPorId(initialId?: string) {
    const [v_datos, fn_asignarDatos] = useState<Ticket | null>(null);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_recargar = useCallback(async () => {
        // No hacer nada si no hay ticket ID
        if (!initialId) return;

        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ ticket: Ticket | null }>(`/api/ticket/${initialId}`);

            fn_asignarDatos(v_respuesta.ticket || null);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [initialId]);

    // Auto-fetch cuando el ID cambie
    useEffect(() => {
        if (initialId) {
            fn_recargar();
        }
    }, [initialId, fn_recargar]);

    return { data: v_datos, loading: v_estaCargando, error: v_error, refetch: fn_recargar };
}
