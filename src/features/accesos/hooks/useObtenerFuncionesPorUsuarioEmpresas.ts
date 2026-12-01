import { useCallback, useEffect, useState } from 'react';
import { fn_consultarApi } from '@/compartido/api/graphql/cliente';
import type { FuncionesPorUsuarioEmpresa } from "@/features/accesos/servicios/graphql/MOD06/tipos";

export const useObtenerFuncionesPorUsuarioEmpresas = () => {
    const [v_datos, fn_asignarDatos] = useState<FuncionesPorUsuarioEmpresa[]>([]);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_recargar = useCallback(async () => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);
        try {
            const v_respuesta = await fn_consultarApi<{ data: FuncionesPorUsuarioEmpresa[] }>('/api/MOD06/empresas');
            fn_asignarDatos(v_respuesta.data ?? []);
        } catch (err) {
            fn_asignarError(err instanceof Error ? err : new Error(String(err)));
            fn_asignarDatos([]);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, []);

    useEffect(() => {
        fn_recargar();
    }, [fn_recargar]);

    return {
        data: v_datos,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    };
};
