"use client";

/**
 * Hook useGetTicketsByUserId
 * ==================
 * Hook personalizado para obtener tickets de un usuario específico
 *
 * Flujo:
 * 1. Hook llama a fetch('/api/tickets/usuario/{userId}')
 * 2. Route handler (src/app/api/tickets/usuario/[userId]/route.ts) recibe request
 * 3. Handler ejecuta query GraphQL en servidor (sin CORS)
 * 4. Hook retorna { data, loading, error, refetch }
 */

import { useState, useCallback, useEffect } from "react";
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import { type Ticket } from "@/features/tickets/servicios/graphql/tipos";

/**
 * Hook para obtener tickets desde el servidor
 *
 * @param filters Filtros opcionales para buscar tickets
 * @returns { data, loading, error, refetch }
 *
 * Ejemplo de uso:
 * ```ts
 * const { data, loading, error } = useGetTicketsByUserId('123');
 * ```
 */
export function useObtenerTicketsPorIdUsuario(userId: string) {
    const [v_datos, fn_asignarDatos] = useState<Ticket[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    /**
   * Ejecuta fetch a /api/tickets con filtros
   */
    const fn_recargar = useCallback(async () => {
        if (!Number.isSafeInteger(Number(userId)) || Number(userId) <= 0) return;
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            // Construir URL
            const v_url = `/api/tickets/usuario/${userId}`;

            // Hacer request al route handler
            const v_respuesta = await fn_consultarApi<{ tickets: Ticket[] }>(v_url);

            fn_asignarDatos(v_respuesta.tickets || []);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [userId]);

    // Auto-fetch cuando los filtros cambien
    useEffect(() => {
        fn_recargar();
    }, [fn_recargar]);

    return {
        data: v_datos,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    };
}
