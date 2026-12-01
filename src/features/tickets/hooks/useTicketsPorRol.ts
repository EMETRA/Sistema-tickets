"use client";

/**
 * Hook useTicketsByRole
 * ======================
 * Abstrae la lógica de filtrados de tickets según el rol del usuario
 *
 * Comportamiento por rol:
 * - ADMINISTRADOR: Ver todos los tickets (sin filtro especial)
 * - TECNICO/DESARROLLADOR: Ver tickets asignados a su usuario
 * - USUARIO: Ver tickets creados por su usuario
 *
 * Flujo:
 * 1. Obtiene el rol y ID del usuario desde Zustand
 * 2. Calcula los filtros según el rol
 * 3. Llama a useGetTickets() con los filtros
 * 4. Retorna datos, loading, error, refetch
 */

import { useObtenerTickets } from "./useObtenerTickets";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import { type EntradaFiltroTicket } from "@/features/tickets/servicios/graphql/tipos";
import { useMemo } from "react";

/**
 * Hook que retorna tickets filtrados automáticamente según el rol del usuario
 *
 * @param additionalFilters Filtros adicionales que se combinan con los del rol
 * @returns { data, loading, error, refetch }
 *
 * Ejemplo de uso:
 * ```ts
 * // Sin filtros adicionales
 * const { data: ticketsData, loading } = useTicketsByRole();
 *
 * // Con filtros adicionales
 * const { data } = useTicketsByRole({ estadoId: 1 });
 * ```
 */
export function useTicketsPorRol(
    additionalFilters?: EntradaFiltroTicket,
    scope: "role" | "created" = "role",
) {
    const v_rol = useAlmacenAutenticacion((state) => state.getRole());
    const v_idUsuarioAlmacenado = useAlmacenAutenticacion((state) => state.getUserId());

    // Convertir userId a number si es posible, o dejar como undefined
    const v_idUsuario = v_idUsuarioAlmacenado
        ? isNaN(Number(v_idUsuarioAlmacenado))
            ? undefined
            : Number(v_idUsuarioAlmacenado)
        : undefined;

    if (v_rol === null) {
        throw new Error(
            "useTicketsByRole debe ser usado dentro de un AuthProvider",
        );
    }

    // Memoizar los filtros para evitar ciclos infinitos
    // Solo se recalcula si role, userId o additionalFilters cambian
    const v_filtros = useMemo(() => {
        let v_filtrosCalculados: EntradaFiltroTicket | undefined;

        if (scope === "created")
            return { ...additionalFilters, usuarioCreadorId: v_idUsuario };

        switch (v_rol) {
        case "ADMINISTRADOR":
        // Ver todos los tickets (sin filtro especial por rol)
        // Solo aplica filtros adicionales si los hay
            v_filtrosCalculados = additionalFilters;
            break;

        case "TECNICO":
        case "DESARROLLADOR":
        // Ver tickets asignados a este usuario
            v_filtrosCalculados = {
                ...additionalFilters,
                usuarioAsignadoId: v_idUsuario || undefined,
            };
            break;

        case "USUARIO":
        default:
        // Ver tickets creados por este usuario
            v_filtrosCalculados = {
                ...additionalFilters,
                usuarioCreadorId: v_idUsuario || undefined,
            };
            break;
        }

        return v_filtrosCalculados;
    }, [v_rol, v_idUsuario, additionalFilters, scope]);

    // Delegar a useGetTickets con los filtros calculados
    return useObtenerTickets(
        v_filtros,
        (v_rol === "ADMINISTRADOR" && scope === "role") ||
      (Number.isSafeInteger(v_idUsuario) && Number(v_idUsuario) > 0),
    );
}
