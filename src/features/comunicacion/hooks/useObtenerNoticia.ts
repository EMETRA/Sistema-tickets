'use client';

import { useEffect, useState, useCallback } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { NoticiaDetalle } from "@/features/comunicacion/servicios/graphql/COM03/tipos";

interface RetornoObtenerNoticia {
  data: NoticiaDetalle | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Obtiene el detalle de una noticia (COM03, modo edición).
 * Si `id` es null no hace la petición (modo creación).
 */
export function useObtenerNoticia(id: string | null): RetornoObtenerNoticia {
    const [v_datos, fn_asignarDatos] = useState<NoticiaDetalle | null>(null);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(Boolean(id));
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_obtenerDatos = useCallback(async () => {
        if (!id) {
            fn_asignarDatos(null);
            fn_asignarEstaCargando(false);
            return;
        }

        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ data: NoticiaDetalle }>(`/api/COM03/noticia/${encodeURIComponent(id)}`);
            fn_asignarDatos(v_respuesta.data ?? null);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
            fn_asignarDatos(null);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [id]);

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
