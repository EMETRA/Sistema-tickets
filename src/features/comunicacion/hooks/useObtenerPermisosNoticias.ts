'use client';

import { useCallback, useEffect, useState } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';

/**
 * Permisos de noticias del usuario de la sesión (api-tickets, `usuario { permisos }`).
 * `data` es null mientras carga o si la consulta falla. La UI permite reintentar sin
 * asumir permisos; el backend verifica cada operación.
 */
export function useObtenerPermisosNoticias() {
    const [v_datos, fn_asignarDatos] = useState<string[] | null>(null);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(true);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_obtenerDatos = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ data: string[] }>('/api/COM03/permisos');
            fn_asignarDatos(Array.isArray(v_respuesta.data) ? v_respuesta.data : []);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
            fn_asignarDatos(null);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, []);

    useEffect(() => {
        fn_obtenerDatos();
    }, [fn_obtenerDatos]);

    return { data: v_datos, loading: v_estaCargando, error: v_error, refetch: fn_obtenerDatos };
}
