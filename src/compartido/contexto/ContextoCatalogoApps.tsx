"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { useObtenerCatalogoApps } from "@/compartido/api/hooks/useObtenerCatalogoApps";
import type { CatalogoApps } from "@/compartido/configuracion/catalogoApps";

type ValorContextoCatalogoApps = {
    catalog: CatalogoApps | null;
    loading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
};

const ContextoCatalogoApps = createContext<ValorContextoCatalogoApps | null>(null);

export function ProveedorCatalogoApps({ children }: { children: ReactNode }) {
    const {
        data: v_datos,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    } = useObtenerCatalogoApps();
    const v_tieneObtenido = useRef(false);

    useEffect(() => {
        if (!v_tieneObtenido.current) {
            v_tieneObtenido.current = true;
            void fn_recargar();
        }
    }, [fn_recargar]);

    return (
        <ContextoCatalogoApps.Provider
            value={{
                catalog: v_datos,
                loading: v_estaCargando,
                error: v_error,
                refetch: fn_recargar,
            }}
        >
            {children}
        </ContextoCatalogoApps.Provider>
    );
}

export function useContextoCatalogoApps(): ValorContextoCatalogoApps {
    const v_contexto = useContext(ContextoCatalogoApps);
    if (!v_contexto) {
        throw new Error("useAppsCatalogContext debe usarse dentro de AppsCatalogProvider");
    }
    return v_contexto;
}
