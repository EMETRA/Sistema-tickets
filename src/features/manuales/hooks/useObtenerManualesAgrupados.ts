'use client';

import { useEffect, useState, useCallback } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { ManualesPorCategoria, EntradaFiltroManuales } from "@/features/manuales/servicios/graphql/MOD07/tipos";

interface RetornoObtenerManualesAgrupados {
  data: ManualesPorCategoria[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useObtenerManualesAgrupados(filters?: EntradaFiltroManuales): RetornoObtenerManualesAgrupados {
    const [v_datos, fn_asignarDatos] = useState<ManualesPorCategoria[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_obtenerDatos = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_parametros = new URLSearchParams();

            if (filters?.busqueda) {
                v_parametros.set('busqueda', filters.busqueda);
            }

            if (filters?.categoria) {
                v_parametros.set('categoria', filters.categoria);
            }

            const v_url = `/api/MOD07/manualesAgrupados${v_parametros.toString() ? `?${v_parametros.toString()}` : ''}`;
            const v_respuesta = await fn_consultarApi<{ data: ManualesPorCategoria[] }>(v_url);

            fn_asignarDatos(v_respuesta.data || []);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
            fn_asignarDatos([]);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [filters]);

    useEffect(() => {
        fn_obtenerDatos();
    }, [fn_obtenerDatos]);

    return {
        data: v_datos,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_obtenerDatos,
    };
}
