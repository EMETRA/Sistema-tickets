'use client';

import { useEffect, useState, useCallback } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { CategoriaNoticia } from "@/features/comunicacion/servicios/graphql/COM03/tipos";

interface RetornoObtenerCategoriasNoticia {
  data: CategoriaNoticia[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Obtiene el árbol de categorías de noticias (COM03).
 */
export function useObtenerCategoriasNoticia(): RetornoObtenerCategoriasNoticia {
    const [v_datos, fn_asignarDatos] = useState<CategoriaNoticia[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(true);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_obtenerDatos = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ data: CategoriaNoticia[] }>('/api/COM03/categorias');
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
