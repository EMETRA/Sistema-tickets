'use client';

import { useCallback, useEffect, useState } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { ReporteRhCampoInfo } from "@/features/rrhh/servicios/graphql/MOD05/tipos";

interface RetornoObtenerReporteRhCamposDisponibles {
  data: ReporteRhCampoInfo[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useObtenerReporteRhCamposDisponibles(): RetornoObtenerReporteRhCamposDisponibles {
    const [v_datos, fn_asignarDatos] = useState<ReporteRhCampoInfo[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_obtenerDatos = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ data: ReporteRhCampoInfo[] }>(
                '/api/MOD05/reporteRhCamposDisponibles',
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
