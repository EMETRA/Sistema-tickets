'use client';

import { useState, useCallback, useEffect } from 'react';
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import type { EtiquetaTicket } from "@/features/tickets/servicios/graphql/tipos";

export function useObtenerCatalogoEtiquetaTicket() {
    const [v_datos, fn_asignarDatos] = useState<EtiquetaTicket[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(true);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_recargar = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);
        try {
            const v_respuesta = await fn_consultarApi<Record<string, unknown>>('/api/ticket-tag-catalog');
            fn_asignarDatos((v_respuesta.ticketTagCatalog as EtiquetaTicket[]) || []);        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, []);

    useEffect(() => {
        fn_recargar();
    }, [fn_recargar]);

    return { data: v_datos, loading: v_estaCargando, error: v_error, refetch: fn_recargar };
}
