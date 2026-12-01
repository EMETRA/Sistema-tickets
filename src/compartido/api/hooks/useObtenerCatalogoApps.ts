"use client";

/**
 * Hook useGetAppsCatalog
 *
 * Flujo:
 * 1. Hook llama a fetch('/api/apps-catalog')
 * 2. Route handler ejecuta getAppsCatalog() en servidor (AHORITA ESTÁ DUMMY - CAMBIAR)
 * 3. Hook retorna { data, loading, error, refetch }
 */

import { useState } from "react";
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import type { CatalogoApps } from "@/compartido/configuracion/catalogoApps";

export function useObtenerCatalogoApps() {
    const [v_datos, fn_asignarDatos] = useState<CatalogoApps | null>(null);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(true);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    async function fn_recargar() {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ appsCatalog: CatalogoApps }>("/api/apps-catalog");
            fn_asignarDatos(v_respuesta.appsCatalog ?? null);
        } catch (err) {
            const v_siguienteError = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_siguienteError);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }

    return {
        data: v_datos,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    };
}
