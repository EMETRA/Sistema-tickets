import { useState } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { FuncionesPorUsuarioConsulta, EntradaFuncionesPorUsuarioConsulta } from "@/features/accesos/servicios/graphql/MOD06/tipos";

export const useObtenerFuncionesPorUsuarioPermisos = () => {
    const [v_datos, fn_asignarDatos] = useState<FuncionesPorUsuarioConsulta | null>(null);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_obtenerPermisos = async (payload: EntradaFuncionesPorUsuarioConsulta) => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);
        try {
            const v_respuesta = await fn_consultarApi<{ data: FuncionesPorUsuarioConsulta }>('/api/MOD06/permisos', undefined, { method: 'POST', body: JSON.stringify(payload) });
            fn_asignarDatos(v_respuesta.data ?? null);
            return v_respuesta.data ?? null;
        } catch (err) {
            fn_asignarError(err instanceof Error ? err : new Error(String(err)));
            fn_asignarDatos(null);
            throw err;
        } finally {
            fn_asignarEstaCargando(false);
        }
    };

    return {
        data: v_datos,
        isLoading: v_estaCargando,
        error: v_error,
        fetchPermisos: fn_obtenerPermisos,
    };
};
