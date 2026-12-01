"use client";
import { useCallback } from "react";
import { useCrearTicket } from "@/features/tickets/hooks/useCrearTicket";
import type { DatosFormularioTicket } from "@/features/tickets/componentes/PanelCreacionTicket/tipos";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";

export const DEPARTAMENTOS_TICKET = [
    { label: "Técnico", value: "1" },
    { label: "Desarrollador", value: "2" },
];

/** Flujo único de creación: lo comparten la página /tickets-creation y la ventana. */
export function useEnviarTicket() {
    const {
        createTicket: fn_crearTicket,
        loading: v_estaCargando,
        error: v_error,
        uploadProgress: v_progresoSubida,
    } = useCrearTicket();
    const v_idUsuario = useAlmacenAutenticacion((state) => state.getUserId());
    const v_rol = useAlmacenAutenticacion((state) => state.getRole());

    const fn_enviar = useCallback(
        async (data: DatosFormularioTicket) => {
            if (!Number.isSafeInteger(Number(v_idUsuario)) || Number(v_idUsuario) <= 0) return null;
            const v_usuarioAsignadoId =
                v_rol === "ADMINISTRADOR" && v_idUsuario ? parseInt(v_idUsuario, 10) : undefined;
            const v_resultado = await fn_crearTicket(
                {
                    titulo: data.subject,
                    descripcion: data.description,
                    categoriaId:
                        typeof data.departmentId === "string"
                            ? parseInt(data.departmentId, 10)
                            : data.departmentId,
                    prioridadId: 2,
                    estadoId: v_usuarioAsignadoId ? 2 : 1,
                    usuarioCreadorId: Number(v_idUsuario),
                    usuarioAsignadoId: v_usuarioAsignadoId,
                    tiempoEstimado: 60,
                },
                data.files.map((f) => f.file),
            );
            return v_resultado.ticket;
        },
        [fn_crearTicket, v_rol, v_idUsuario],
    );

    return { submit: fn_enviar, loading: v_estaCargando, error: v_error, uploadProgress: v_progresoSubida };
}
