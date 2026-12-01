'use client';

import { useState, useCallback, useEffect } from 'react';
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import type { Usuario } from "@/features/tickets/servicios/graphql/usuarios.tipos";

export function useObtenerUsuarios() {
    const [v_datos, fn_asignarDatos] = useState<Usuario[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_recargar = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ users: Usuario[] }>('/api/users');
            fn_asignarDatos(v_respuesta.users || []);
        } catch (err) {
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
