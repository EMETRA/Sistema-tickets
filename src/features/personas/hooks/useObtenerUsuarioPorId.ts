"use client";

/**
 * Hook useGetUserById
 *
 * Flujo:
 * 1. Hook llama a apiFetch('/api/usuario/[userId]')
 * 2. Route handler recibe Authorization header
 * 3. Route handler ejecuta graphqlRequest(GET_USER_BY_ID_QUERY)
 * 4. graphqlRequest() lee token del header y lo envía al backend
 * 5. Hook retorna { data, loading, error, refetch }
 */

import { useState, useEffect, useCallback } from "react";
import { fn_consultarApi } from "@/compartido/api/graphql/cliente";
import { type UsuarioPerfil } from "@/compartido/api/graphql/aplicaciones/tipos";

/**
 * Hook para obtener el perfil de un usuario específico por su ID
 *
 * @param userId ID del usuario a obtener
 * @returns { data, loading, error, refetch }
 */
export function useObtenerUsuarioPorId(userId: number) {
    const [v_datos, fn_asignarDatos] = useState<UsuarioPerfil | null>(null);
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_recargar = useCallback(async () => {
        if (!Number.isSafeInteger(userId) || userId <= 0) return;
        fn_asignarEstaCargando(true);
        fn_asignarError(null);

        try {
            const v_respuesta = await fn_consultarApi<{ usuario: UsuarioPerfil }>(
                `/api/usuario/${userId}`,
            );

            fn_asignarDatos(v_respuesta.usuario || null);
        } catch (err) {
            const v_error = err instanceof Error ? err : new Error(String(err));
            fn_asignarError(v_error);
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, [userId]);

    // Auto-ejecutar refetch cuando userId cambia
    useEffect(() => {
        fn_recargar();
    }, [fn_recargar]);

    return {
        data: v_datos,
        loading: v_estaCargando,
        error: v_error,
        refetch: fn_recargar,
    };
}
