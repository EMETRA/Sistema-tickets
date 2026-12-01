"use client";
import { useEffect, useState } from "react";
import {
    QueryClient,
    QueryClientProvider,
    useQueries,
    useQuery,
    type QueryKey,
    type UseQueryOptions,
} from "@tanstack/react-query";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { fn_manejarMutacionPlataforma, ErrorPlataforma, fn_consultarPlataforma } from "./cliente";

/**
 * Consultas al API del Panel con TanStack Query: caché compartida entre
 * pantallas, cancelación al desmontar, reintento ante fallas de red y
 * actualización con `refetch()` o invalidando la clave.
 */
export function fn_crearClienteConsulta() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // Muestra al instante lo que ya está en caché y lo actualiza al volver a la pantalla
                // (mismo resultado que antes, sin pantallas en blanco). Las listas estables (personas)
                // definen su propio staleTime.
                staleTime: 0,
                gcTime: 5 * 60_000,
                refetchOnWindowFocus: false,
                // Reintenta solo fallas temporales: sin conexión, tiempo agotado o servidor no disponible
                // (502, 503, 504). Permisos, validación o «no implementado» se muestran de inmediato.
                retry: (failures, error) =>
                    failures < 2 &&
                    (!(error instanceof ErrorPlataforma) || [502, 503, 504].includes(error.status)),
            },
        },
    });
}

export function ProveedorConsulta({ children }: { children: React.ReactNode }) {
    const [v_cliente] = useState(fn_crearClienteConsulta);
    const v_token = useAlmacenAutenticacion((s) => s.token);
    // Al cambiar de sesión no deben quedar datos de la cuenta anterior.
    useEffect(() => () => v_cliente.clear(), [v_cliente, v_token]);
    // Después de cualquier guardado (platformCommand) se actualizan las consultas visibles.
    useEffect(
        () =>
            fn_manejarMutacionPlataforma(() => void v_cliente.invalidateQueries({ queryKey: ["platform"] })),
        [v_cliente],
    );
    return <QueryClientProvider client={v_cliente}>{children}</QueryClientProvider>;
}

/** Clave estándar de una ruta del API: ["platform", "/records/activos?…"]. */
export const fn_obtenerClavePlataforma = (path: string): QueryKey => ["platform", path];

type OpcionesConsultaPlataforma<T> = Omit<UseQueryOptions<T, Error, T, QueryKey>, "queryKey" | "queryFn"> & {
    /** Contador de «Actualizar» del componente padre: al cambiar, se vuelve a consultar. */
    revision?: number;
};

const fn_obtenerPlataforma =
    <T,>(path: string) =>
    ({ signal }: { signal: AbortSignal }) =>
        fn_consultarPlataforma<T>(path, { signal: AbortSignal.any([signal, AbortSignal.timeout(45_000)]) });

/** Lee una ruta del API del Panel. `path = null` deja la consulta en espera (p. ej. sin selección). */
export function useConsultaPlataforma<T>(path: string | null, options: OpcionesConsultaPlataforma<T> = {}) {
    const { revision: v_revision, ...v_resto } = options;
    return useQuery<T, Error, T, QueryKey>({
        queryKey:
            v_revision === undefined
                ? fn_obtenerClavePlataforma(path || "")
                : [...fn_obtenerClavePlataforma(path || ""), v_revision],
        queryFn: fn_obtenerPlataforma<T>(path!),
        ...v_resto,
        enabled: !!path && (v_resto.enabled ?? true),
    });
}

/**
 * Varias rutas en paralelo. Cada una falla por separado: su dato queda en `null` y las demás se
 * muestran (como los `Promise.all(... .catch(() => null))` anteriores).
 */
export function useConsultasPlataforma<T>(
    paths: (string | null)[],
    {
        revision,
        enabled = true,
        staleTime,
    }: { revision?: number; enabled?: boolean; staleTime?: number } = {},
) {
    return useQueries({
        queries: paths.map((path) => ({
            queryKey:
                revision === undefined
                    ? fn_obtenerClavePlataforma(path || "")
                    : [...fn_obtenerClavePlataforma(path || ""), revision],
            queryFn: fn_obtenerPlataforma<T>(path!),
            enabled: enabled && !!path,
            staleTime,
        })),
        combine: (results) => ({
            data: results.map((r) => (r.data as T | undefined) ?? null),
            pending: results.some((r) => r.isPending && r.fetchStatus !== "idle"),
            error: results.find((r) => r.error)?.error ?? null,
            refetch: () => Promise.all(results.map((r) => r.refetch())),
        }),
    });
}

/** Mensaje legible de un error de consulta (con referencia de soporte si existe). */
export function fn_obtenerMensajeErrorConsulta(
    error: unknown,
    fallback = "No se pudo cargar la información.",
) {
    if (!error) return "";
    const v_mensaje = error instanceof Error && error.message ? error.message : fallback;
    return error instanceof ErrorPlataforma && error.reference
        ? `${v_mensaje} Referencia: ${error.reference}`
        : v_mensaje;
}
