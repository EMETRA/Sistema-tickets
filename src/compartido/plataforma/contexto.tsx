"use client";
import { createContext, useContext, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { fn_consultarPlataforma, ErrorPlataforma } from "./cliente";
import { fn_asignarEntornoPlataforma } from "./entorno";
import type { DatosContextoPlataforma } from "./tipos";
type Estado = {
    data: DatosContextoPlataforma | null;
    loading: boolean;
    error: string;
    disabled: boolean;
    refresh: () => Promise<void>;
};
const Contexto = createContext<Estado>({
    data: null,
    loading: true,
    error: "",
    disabled: false,
    refresh: async () => {},
});
export function ProveedorPlataforma({ children }: { children: React.ReactNode }) {
    const v_token = useAlmacenAutenticacion((s) => s.token),
        v_estaHidratado = useAlmacenAutenticacion((s) => s.isHydrated);
    const v_estaHabilitado = !!v_token && v_estaHidratado;
    // Arranque del espacio de trabajo (definiciones, equipos y permisos). Su clave no está bajo
    // «platform»: los guardados no lo vuelven a pedir; se actualiza con refresh() o al cambiar de sesión.
    const v_consulta = useQuery({
        queryKey: ["sesion", "bootstrap", v_token],
        enabled: v_estaHabilitado,
        staleTime: Infinity,
        queryFn: async ({ signal }) => {
            const v_valor = await fn_consultarPlataforma<DatosContextoPlataforma>("/bootstrap", { signal });
            if (
                v_valor.enabled !== true ||
                !v_valor.actor ||
                !v_valor.definitions ||
                !Array.isArray(v_valor.teams)
            )
                throw new ErrorPlataforma("La respuesta del espacio de trabajo no es válida.", 502);
            return v_valor;
        },
    });
    const v_datos = v_estaHabilitado ? (v_consulta.data ?? null) : null;
    // El resto del panel lee el espacio de trabajo vigente fuera de React (platform/runtime).
    useEffect(() => fn_asignarEntornoPlataforma(v_datos), [v_datos]);
    const v_estaDeshabilitado =
        v_consulta.error instanceof ErrorPlataforma && v_consulta.error.code === "FEATURE_DISABLED";
    const v_error =
        v_consulta.error && !v_estaDeshabilitado
            ? v_consulta.error instanceof Error
                ? v_consulta.error.message
                : "No se pudo cargar tu espacio de trabajo."
            : "";
    const v_estaCargando = v_estaHabilitado && v_consulta.isFetching;
    const { refetch: fn_recargar } = v_consulta;
    const fn_actualizar = useCallback(async () => {
        await fn_recargar();
    }, [fn_recargar]);
    return (
        <Contexto.Provider
            value={{
                data: v_datos,
                loading: v_estaCargando,
                error: v_error,
                disabled: v_estaDeshabilitado,
                refresh: fn_actualizar,
            }}
        >
            {children}
        </Contexto.Provider>
    );
}
export function usePlataforma() {
    return useContext(Contexto);
}
