'use client';

import { useEffect, useState, useCallback } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { ManualCategoriaResumen } from "@/features/manuales/servicios/graphql/MOD07/tipos";

interface RetornoObtenerManualesCategorias {
  data: ManualCategoriaResumen[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useObtenerManualesCategorias(): RetornoObtenerManualesCategorias {
    const [v_datos, fn_asignarDatos] = useState<ManualCategoriaResumen[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_obtenerDatos = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ data: ManualCategoriaResumen[] }>(
                '/api/MOD07/manualesCategorias'
            );

            fn_asignarDatos(v_respuesta.data || []);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
            fn_asignarDatos([]);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, []);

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
