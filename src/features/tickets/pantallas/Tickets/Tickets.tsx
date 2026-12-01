"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDialogoCrearTicket } from "@/compartido/estado/useDialogoCrearTicket";
import { PanelTablaTickets } from "@/features/tickets/componentes/PanelTablaTickets";
import { Ticket } from "@/features/tickets/componentes/PanelTablaTickets/tipos";
import { useTicketsPorRol } from "@/features/tickets/hooks/useTicketsPorRol";
import { useActualizarTicket } from "@/features/tickets/hooks/useActualizarTicket";
import styles from "./Tickets.module.scss";

import { ManejadorError } from "@/compartido/api/graphql/errores";

import type { EstadoChip } from "@/features/tickets/componentes/ChipEstadoTicket/tipos";

const Tickets = ({ scope = "role" }: { scope?: "role" | "created" }) => {
    const v_versionCreada = useDialogoCrearTicket((s) => s.createdVersion);
    // Hook que obtiene tickets filtrados automáticamente según el rol del usuario
    const {
        data: v_datosTickets,
        loading: v_estaCargando,
        error: v_errorCarga,
        refetch: fn_recargarTickets,
    } = useTicketsPorRol(undefined, scope);
    const { updateTicket: fn_actualizarTicket, loading: v_estaActualizando } = useActualizarTicket();
    const [v_mensajeAccion, fn_asignarMensajeAccion] = useState("");
    const [v_errorAccion, fn_asignarErrorAccion] = useState("");

    // Auto-ejecutar refetch al montar el componente (solo una vez)

    const v_seEjecutoUnaVez = useRef(false);

    useEffect(() => {
        if (!v_seEjecutoUnaVez.current) {
            v_seEjecutoUnaVez.current = true;
            fn_recargarTickets();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Un ticket creado desde la ventana aparece sin recargar la lista.
    useEffect(() => {
        if (v_versionCreada) void fn_recargarTickets();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [v_versionCreada]);

    const fn_manejarCancelacionTicket = async (ticketId: string) => {
        fn_asignarMensajeAccion("");
        fn_asignarErrorAccion("");
        try {
            const v_actualizado = await fn_actualizarTicket(ticketId, { estadoId: 4 });
            if (!v_actualizado) throw new Error("No se pudo cancelar el ticket.");
            fn_asignarMensajeAccion("Ticket cancelado. Su historial se conserva.");
            await fn_recargarTickets();
        } catch (err) {
            fn_asignarErrorAccion(ManejadorError.getUserMessage(err));
        }
    };

    const fn_manejarAsignacionTicket = async (ticketId: string, userId: string | number) => {
        fn_asignarMensajeAccion("");
        fn_asignarErrorAccion("");
        try {
            // 1. Normalizamos los IDs
            const v_tId = ticketId.toString();
            // El backend espera un Int para el ID de usuario según el README
            const v_uId = typeof userId === "string" ? parseInt(userId, 10) : userId;

            if (!Number.isSafeInteger(v_uId) || v_uId <= 0) {
                fn_asignarErrorAccion("Selecciona un responsable válido.");
                return;
            }
            const v_respuesta = await fn_actualizarTicket(v_tId, {
                usuarioAsignadoId: v_uId,
                estadoId: 2,
            });

            if (v_respuesta) {
                fn_asignarMensajeAccion("Ticket asignado correctamente.");
                await fn_recargarTickets?.();
            }
        } catch (err) {
            fn_asignarErrorAccion(ManejadorError.getUserMessage(err));
        }
    };

    // Derivar estados
    const v_error = v_errorCarga ? "No fue posible cargar los tickets. Intenta nuevamente." : "";

    // Función para formatear fecha
    // Si es hoy, retorna solo la hora; si no, retorna fecha y hora
    const fn_formatearFechaTicket = (dateString: string): string => {
        const v_fechaTicket = new Date(dateString);
        const v_hoy = new Date();

        const v_esHoy =
            v_fechaTicket.getDate() === v_hoy.getDate() &&
            v_fechaTicket.getMonth() === v_hoy.getMonth() &&
            v_fechaTicket.getFullYear() === v_hoy.getFullYear();

        if (v_esHoy) {
            // Mostrar solo la hora
            return v_fechaTicket.toLocaleTimeString("es-GT", {
                hour: "2-digit",
                minute: "2-digit",
            });
        } else {
            // Mostrar fecha y hora
            return v_fechaTicket.toLocaleString("es-GT", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
        }
    };

    // Mapear tickets del API al tipo esperado por TicketsTablePanel
    const v_ticketsTransformados: Ticket[] =
        v_datosTickets?.map((ticket) => {
            return {
                id: ticket.id,
                code: ticket.codigo || "#" + ticket.id,
                user: {
                    id: ticket.usuarioCreadorId,
                    name: ticket.creador.nombre,
                    email: "",
                    department: ticket.creador.department || "Sin departamento",
                    initials:
                        ticket.creador.nombre.charAt(0) +
                        (ticket.creador.nombre.split(" ")[1]?.charAt(0) || ""),
                    avatar: ticket.creador.avatar,
                },
                title: ticket.titulo,
                description: ticket.descripcion,
                date: fn_formatearFechaTicket(ticket.fechaCreacion),
                status: {
                    label: ticket.estadoNombre,
                    state: ticket.estadoNombre.toLowerCase().replaceAll(" ", "_") as EstadoChip,
                },
                assignedTo: ticket.asignado
                    ? {
                          id: ticket.asignado.id,
                          name: ticket.asignado.nombre,
                          initials:
                              ticket.asignado.nombre.charAt(0) +
                              (ticket.asignado.nombre.split(" ")[1]?.charAt(0) || ""),
                          avatarSrc: ticket.asignado.avatar || undefined,
                      }
                    : null,
            };
        }) || [];

    const fn_manejarExportacionTickets = () => {
        if (!v_ticketsTransformados.length) return;

        const v_encabezados = [
            "ID",
            "Usuario",
            "Departamento",
            "Título",
            "Descripción",
            "Fecha",
            "Estado",
            "Asignado a",
        ];

        const v_filas = v_ticketsTransformados.map((ticket) => [
            ticket.id,
            ticket.user.name,
            ticket.user.department,
            ticket.title,
            // Strip markdown and wrap in quotes to handle commas/newlines
            `"${ticket.description.replace(/"/g, '""').replace(/\n/g, " ")}"`,
            ticket.date,
            ticket.status.label,
            ticket.assignedTo?.name ?? "Sin asignar",
        ]);

        const v_contenidoCsv = [v_encabezados.join(","), ...v_filas.map((row) => row.join(","))].join("\n");

        const v_blob = new Blob(["\uFEFF" + v_contenidoCsv], {
            type: "text/csv;charset=utf-8;",
        }); // \uFEFF = BOM for Excel UTF-8
        const v_url = URL.createObjectURL(v_blob);
        const v_enlace = document.createElement("a");
        v_enlace.href = v_url;
        v_enlace.download = `tickets_${new Date().toISOString().split("T")[0]}.csv`;
        v_enlace.click();
        URL.revokeObjectURL(v_url);
    };

    return (
        <div className={styles.mainContainer}>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                    <button type="button" onClick={() => void fn_recargarTickets()}>
                        Reintentar
                    </button>
                </p>
            )}
            {v_mensajeAccion && (
                <p role="status" className={styles.success}>
                    {v_mensajeAccion}
                </p>
            )}
            {v_errorAccion && (
                <p role="alert" className={styles.error}>
                    {v_errorAccion}
                </p>
            )}
            <PanelTablaTickets
                tickets={v_ticketsTransformados}
                loading={v_estaCargando || v_estaActualizando}
                onAssign={fn_manejarAsignacionTicket}
                onDelete={fn_manejarCancelacionTicket}
                onExport={fn_manejarExportacionTickets}
                onRefresh={() => void fn_recargarTickets()}
                onTicketUpdated={fn_recargarTickets}
            />
        </div>
    );
};

export default Tickets;
