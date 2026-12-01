"use client";

/**
 * Hook useGetTickets
 * ==================
 * Hook personalizado para obtener tickets con soporte de filtros
 *
 * Flujo:
 * 1. Hook llama a fetch('/api/tickets?filtros')
 * 2. Route handler (src/app/api/tickets/route.ts) recibe request
 * 3. Handler ejecuta query GraphQL en servidor (sin CORS)
 * 4. Hook retorna { data, loading, error, refetch }
 */

import { useState, useCallback, useEffect } from "react";
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import { type Ticket, type EntradaFiltroTicket } from "@/features/tickets/servicios/graphql/tipos";

/**
 * Hook para obtener tickets desde el servidor
 *
 * @param filters Filtros opcionales para buscar tickets
 * @returns { data, loading, error, refetch }
 *
 * Ejemplo de uso:
 * ```ts
 * const { data, loading, error } = useGetTickets();
 * const { data: filtered } = useGetTickets({ estadoId: '1', prioridadId: '2' });
 * ```
 */
export function useObtenerTickets(filters?: EntradaFiltroTicket, enabled = true) {
    const [v_datos, fn_asignarDatos] = useState<Ticket[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    /**
   * Ejecuta fetch a /api/tickets con filtros
   */
    const fn_recargar = useCallback(async () => {
        if (!enabled) {
            fn_asignarDatos([]);
            return;
        }
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            // Construir query params de filtros
            const v_parametros = new URLSearchParams();

            if (filters) {
                // Para cada filtro, convertir a número si es necesario
                if (filters.categoriaId)
                    v_parametros.append("categoriaId", String(filters.categoriaId));
                if (filters.estadoId)
                    v_parametros.append("estadoId", String(filters.estadoId));
                if (filters.prioridadId)
                    v_parametros.append("prioridadId", String(filters.prioridadId));
                if (filters.usuarioAsignadoId)
                    v_parametros.append("usuarioAsignadoId", String(filters.usuarioAsignadoId));
                if (filters.usuarioCreadorId)
                    v_parametros.append("usuarioCreadorId", String(filters.usuarioCreadorId));
            }

            // Construir URL
            const v_url = `/api/tickets${v_parametros.toString() ? `?${v_parametros.toString()}` : ""}`;

            // Hacer request al route handler
            const v_respuesta = await fn_consultarApi<{ tickets: Ticket[] }>(v_url);

            fn_asignarDatos(v_respuesta.tickets || []);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [filters, enabled]);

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
