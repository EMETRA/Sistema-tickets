"use client";
import React, { useId, useMemo, useState } from "react";
import classNames from "classnames";
import { Boton } from "@/components/atoms/Boton";
import { ContenidoModal } from "@/components/molecules/ContenidoModal";
import { AlertaEnLinea } from "@/components/molecules/AlertaEnLinea";
import { ChipEstadoTicket } from "@/features/tickets/componentes/ChipEstadoTicket";
import { ChipAsignado } from "@/features/tickets/componentes/ChipAsignado";
import ModalSeleccionUsuario from "@/features/tickets/componentes/ModalSeleccionUsuario";
import { DetalleTicket } from "@/features/tickets/componentes/DetalleTicket";
import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";
import type { PropsPanelTablaTickets } from "./tipos";
import styles from "./PanelTablaTickets.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

export const PanelTablaTickets: React.FC<PropsPanelTablaTickets> = ({
    tickets,
    onDelete,
    onAssign,
    onExport,
    onRefresh,
    onOpenTicket,
    loading = false,
    className,
    onTicketUpdated,
}) => {
    const v_idBusqueda = useId(),
        v_idFiltros = useId();
    const v_esPrimeraCarga = loading && !tickets.length;
    const [v_filtroSeleccionado, fn_asignarFiltroSeleccionado] = useState("all");
    const [v_estadoSeleccionado, fn_asignarEstadoSeleccionado] = useState("all");
    const [v_consulta, fn_asignarConsulta] = useState("");
    const [v_estaFiltrosAbiertos, fn_asignarEstaFiltrosAbiertos] = useState(false);
    const [v_pagina, fn_asignarPagina] = useState(0);
    const [v_ticketPorEliminar, fn_asignarTicketPorEliminar] = useState<string | null>(null);
    const [v_estaModalEliminacionAbierto, fn_asignarEstaModalEliminacionAbierto] = useState(false);
    const [v_idsTicketOcultos, fn_asignarIdsTicketOcultos] = useState<Array<string | number>>([]);
    const [v_cancelacionPendiente, fn_asignarCancelacionPendiente] = useState<{
        id: string;
        title: string;
    } | null>(null);
    const [v_estaAbiertoModalChipAsignado, fn_asignarEstaAbiertoModalChipAsignado] = useState(false);
    const [v_ticketPorAsignar, fn_asignarTicketPorAsignar] = useState<string | null>(null);
    const [v_estaAsignando, fn_asignarEstaAsignando] = useState(false);
    const [v_idTicketSeleccionado, fn_asignarIdTicketSeleccionado] = useState<string | null>(null);
    const v_rol = useAlmacenAutenticacion((state) => state.getRole());
    const v_ticketsFiltrados = useMemo(
        () =>
            tickets.filter((ticket) => {
                if (v_idsTicketOcultos.includes(ticket.id)) return false;
                if (v_filtroSeleccionado === "asignado" && !ticket.assignedTo) return false;
                if (v_filtroSeleccionado === "sin_asignar" && ticket.assignedTo) return false;
                if (v_estadoSeleccionado !== "all" && ticket.status.state !== v_estadoSeleccionado)
                    return false;
                const v_texto = [
                    ticket.code || ticket.id,
                    ticket.title,
                    ticket.user.name,
                    ticket.assignedTo?.name,
                ]
                    .join(" ")
                    .toLocaleLowerCase("es");
                return v_texto.includes(v_consulta.trim().toLocaleLowerCase("es"));
            }),
        [tickets, v_idsTicketOcultos, v_filtroSeleccionado, v_estadoSeleccionado, v_consulta],
    );
    const v_conteoPagina = Math.max(1, Math.ceil(v_ticketsFiltrados.length / 10));
    const v_paginaActual = Math.min(v_pagina, v_conteoPagina - 1);
    const v_filas = v_ticketsFiltrados.slice(v_paginaActual * 10, (v_paginaActual + 1) * 10);
    const v_estados = [
        ...new Map(tickets.map((ticket) => [ticket.status.state, ticket.status.label])).entries(),
    ];
    const fn_abrirTicket = (id: string) =>
        onOpenTicket ? onOpenTicket(id) : fn_asignarIdTicketSeleccionado(id);
    // Manejar apertura del modal de eliminación
    const fn_manejarEliminacionClic = (ticketId: string) => {
        if (v_cancelacionPendiente) {
            return;
        }

        fn_asignarTicketPorEliminar(ticketId);
        fn_asignarEstaModalEliminacionAbierto(true);
    };

    // Confirmar cancelación y mostrar ventana para revertir
    const fn_manejarConfirmacionEliminacion = () => {
        if (v_ticketPorEliminar !== null) {
            const v_ticketSeleccionado = tickets.find((ticket) => ticket.id === v_ticketPorEliminar);
            fn_asignarIdsTicketOcultos((prev) =>
                prev.includes(v_ticketPorEliminar) ? prev : [...prev, v_ticketPorEliminar],
            );
            fn_asignarCancelacionPendiente({
                id: v_ticketPorEliminar,
                title: v_ticketSeleccionado?.title || "Ticket",
            });
            fn_asignarEstaModalEliminacionAbierto(false);
            fn_asignarTicketPorEliminar(null);
        }
    };

    // Cancelar eliminación
    const fn_manejarCancelacionEliminacion = () => {
        fn_asignarEstaModalEliminacionAbierto(false);
        fn_asignarTicketPorEliminar(null);
    };

    const fn_manejarDeshacerCancelacion = () => {
        if (!v_cancelacionPendiente) {
            return;
        }

        fn_asignarIdsTicketOcultos((prev) => prev.filter((id) => id !== v_cancelacionPendiente.id));
        fn_asignarCancelacionPendiente(null);
    };

    const fn_manejarFinalizacionCancelacion = async () => {
        if (!v_cancelacionPendiente) {
            return;
        }

        const v_idTicket = v_cancelacionPendiente.id;
        fn_asignarCancelacionPendiente(null);

        if (!onDelete) {
            return;
        }

        try {
            await onDelete(v_idTicket);
        } catch (error) {
            console.error("Error cancelando ticket:", error);
            // En caso de error, devolver el ticket a la lista.
            fn_asignarIdsTicketOcultos((prev) => prev.filter((id) => id !== v_idTicket));
            return;
        }

        fn_asignarIdsTicketOcultos((prev) => prev.filter((id) => id !== v_idTicket));
    };

    const fn_manejarAsignacionClic = (ticketId: string) => {
        fn_asignarTicketPorAsignar(ticketId);
        fn_asignarEstaAbiertoModalChipAsignado(true);
    };

    const fn_manejarAsignacionConfirmacion = async (selectedUserId: string) => {
        if (v_ticketPorAsignar === null) {
            fn_asignarEstaAbiertoModalChipAsignado(false);
            return;
        }

        if (!onAssign) {
            fn_asignarEstaAbiertoModalChipAsignado(false);
            fn_asignarTicketPorAsignar(null);
            return;
        }

        try {
            fn_asignarEstaAsignando(true);
            await onAssign(v_ticketPorAsignar, selectedUserId);
        } catch (error) {
            console.error("Error asignando ticket:", error);
        } finally {
            fn_asignarEstaAsignando(false);
            fn_asignarEstaAbiertoModalChipAsignado(false);
            fn_asignarTicketPorAsignar(null);
        }
    };

    return (
        <section className={classNames(styles.panel, className)} aria-label="Listado de tickets">
            <div className={styles.toolbar}>
                <div className={styles.search}>
                    <label htmlFor={v_idBusqueda}>Buscar tickets</label>
                    <input
                        id={v_idBusqueda}
                        type="search"
                        placeholder="Buscar por código, asunto o persona"
                        value={v_consulta}
                        onChange={(event) => {
                            fn_asignarConsulta(event.target.value);
                            fn_asignarPagina(0);
                        }}
                    />
                </div>
                <div className={styles.controls}>
                    <Boton
                        variant="outlined"
                        aria-expanded={v_estaFiltrosAbiertos}
                        aria-controls={v_idFiltros}
                        onClick={() => fn_asignarEstaFiltrosAbiertos(!v_estaFiltrosAbiertos)}
                    >
                        Filtros
                        {v_filtroSeleccionado !== "all" || v_estadoSeleccionado !== "all" ? " · Activos" : ""}
                    </Boton>
                    {onRefresh && (
                        <Boton
                            variant="outlined"
                            onClick={onRefresh}
                            state={loading ? "disabled" : "default"}
                        >
                            {loading ? "Actualizando…" : "Actualizar"}
                        </Boton>
                    )}
                    {onExport && ["ADMINISTRADOR", "TECNICO", "DESARROLLADOR"].includes(v_rol || "") && (
                        <Boton variant="outlined" onClick={onExport} state={loading ? "disabled" : "default"}>
                            Exportar
                        </Boton>
                    )}
                </div>
            </div>
            {v_estaFiltrosAbiertos && (
                <div id={v_idFiltros} className={styles.filters}>
                    <label>
                        Estado
                        <select
                            aria-label="Estado"
                            value={v_estadoSeleccionado}
                            onChange={(event) => {
                                fn_asignarEstadoSeleccionado(event.target.value);
                                fn_asignarPagina(0);
                            }}
                        >
                            <option value="all">Todos los estados</option>
                            {v_estados.map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Asignación
                        <select
                            aria-label="Asignación"
                            value={v_filtroSeleccionado}
                            onChange={(event) => {
                                fn_asignarFiltroSeleccionado(event.target.value);
                                fn_asignarPagina(0);
                            }}
                        >
                            <option value="all">Todas las asignaciones</option>
                            <option value="asignado">Asignados</option>
                            <option value="sin_asignar">Sin asignar</option>
                        </select>
                    </label>
                    <button
                        className={styles.link}
                        onClick={() => {
                            fn_asignarEstadoSeleccionado("all");
                            fn_asignarFiltroSeleccionado("all");
                            fn_asignarConsulta("");
                            fn_asignarPagina(0);
                        }}
                    >
                        Limpiar filtros
                    </button>
                </div>
            )}
            {/* Primera carga: skeleton en lugar de la tabla; al actualizar se conservan las filas. */}
            {v_esPrimeraCarga ? (
                <Esqueleto variant="table" rows={6} label="Cargando tickets…" />
            ) : (
                <div className={styles.tableRegion}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Asunto</th>
                                <th>Creado por</th>
                                <th>Estado</th>
                                <th>Asignado a</th>
                                <th>Fecha</th>
                                <th>
                                    <span className={styles.srOnly}>Acciones</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {v_filas.map((ticket) => (
                                <tr key={ticket.id}>
                                    <td>
                                        <button
                                            className={styles.code}
                                            onClick={() => fn_abrirTicket(ticket.id)}
                                            aria-label={"Abrir ticket " + (ticket.code || ticket.id)}
                                        >
                                            {ticket.code || "#" + ticket.id}
                                        </button>
                                    </td>
                                    <td>
                                        <button
                                            className={styles.subject}
                                            onClick={() => fn_abrirTicket(ticket.id)}
                                            aria-label={"Ver detalle de " + ticket.title}
                                        >
                                            {ticket.title}
                                        </button>
                                    </td>
                                    <td>
                                        {ticket.user.name}
                                        {ticket.user.department && <small>{ticket.user.department}</small>}
                                    </td>
                                    <td>
                                        <ChipEstadoTicket
                                            label={ticket.status.label}
                                            state={ticket.status.state}
                                        />
                                    </td>
                                    <td>
                                        {v_rol === "ADMINISTRADOR" && onAssign ? (
                                            <ChipAsignado
                                                assigned={!!ticket.assignedTo}
                                                userName={ticket.assignedTo?.name}
                                                avatarSrc={ticket.assignedTo?.avatarSrc}
                                                avatarInitials={ticket.assignedTo?.initials}
                                                onClick={() => {
                                                    if (!v_estaAsignando) fn_manejarAsignacionClic(ticket.id);
                                                }}
                                            />
                                        ) : (
                                            ticket.assignedTo?.name || "Sin asignar"
                                        )}
                                    </td>
                                    <td className={styles.date}>{ticket.date}</td>
                                    <td>
                                        {onDelete &&
                                            (v_rol === "ADMINISTRADOR" ||
                                                (v_rol === "USUARIO" && !ticket.assignedTo)) &&
                                            !["cancelado", "completado", "resuelto"].includes(
                                                ticket.status.state,
                                            ) && (
                                                <button
                                                    className={styles.cancel}
                                                    aria-label={"Cancelar ticket " + ticket.title}
                                                    disabled={!!v_cancelacionPendiente || v_estaAsignando}
                                                    onClick={() => fn_manejarEliminacionClic(ticket.id)}
                                                >
                                                    Cancelar
                                                </button>
                                            )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {!loading && !v_filas.length && (
                <div className={styles.empty}>
                    <strong>{tickets.length ? "No hay coincidencias" : "Todavía no hay tickets"}</strong>
                    <p>
                        {tickets.length
                            ? "Prueba otro término o limpia los filtros."
                            : "Las solicitudes aparecerán aquí cuando registres un ticket."}
                    </p>
                </div>
            )}
            {!v_esPrimeraCarga && (
                <footer className={styles.footer}>
                    <span>
                        {v_ticketsFiltrados.length}{" "}
                        {v_ticketsFiltrados.length === 1 ? "registro" : "registros"}
                    </span>
                    <nav aria-label="Paginación de tickets">
                        <button
                            disabled={v_paginaActual === 0}
                            onClick={() => fn_asignarPagina(v_paginaActual - 1)}
                        >
                            Anterior
                        </button>
                        <span aria-current="page">
                            {v_paginaActual + 1} de {v_conteoPagina}
                        </span>
                        <button
                            disabled={v_paginaActual >= v_conteoPagina - 1}
                            onClick={() => fn_asignarPagina(v_paginaActual + 1)}
                        >
                            Siguiente
                        </button>
                    </nav>
                </footer>
            )}
            <ContenidoModal
                isOpen={v_estaModalEliminacionAbierto}
                onClose={fn_manejarCancelacionEliminacion}
                onConfirm={fn_manejarConfirmacionEliminacion}
                title="Cancelar ticket"
                description="El ticket se conservará en el historial de cancelados."
                confirmLabel="Confirmar"
                cancelLabel="Volver"
            />
            <AlertaEnLinea
                isOpen={!!v_cancelacionPendiente}
                onClose={fn_manejarFinalizacionCancelacion}
                onAction={fn_manejarDeshacerCancelacion}
                title="Revertir cancelación"
                description="Puedes revertirla antes de que termine la espera."
                actionLabel="Revertir"
                duration={6}
            />
            <ModalSeleccionUsuario
                isOpen={v_estaAbiertoModalChipAsignado}
                onClose={() => {
                    fn_asignarEstaAbiertoModalChipAsignado(false);
                    fn_asignarTicketPorAsignar(null);
                }}
                onConfirm={fn_manejarAsignacionConfirmacion}
            />
            <DetalleTicket
                isOpen={!!v_idTicketSeleccionado}
                onClose={() => fn_asignarIdTicketSeleccionado(null)}
                ticketId={v_idTicketSeleccionado || ""}
                onTicketUpdated={onTicketUpdated}
            />
        </section>
    );
};
export default PanelTablaTickets;
