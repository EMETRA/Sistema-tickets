import React, { useState } from "react";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";

import { Icono } from "@/components/atoms/Icono";
import { Titulo } from "@/components/atoms/Titulo";
import { Texto } from "@/components/atoms/Texto";

import { useObtenerHistorialTicket } from "@/features/tickets/hooks/useObtenerHistorialTicket";

import styles from "./MensajeHistorial.module.scss";
import { PropsMensajeHistorial } from "./tipos";
import type { TicketHistorial } from "@/features/tickets/servicios/graphql/tipos";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const MensajeHistorial: React.FC<PropsMensajeHistorial> = ({
    ticketId,
    className,
    variant = "timeline",
    actorNames = {},
}) => {
    const [v_consulta, fn_asignarConsulta] = useState("");
    const v_mapaIcono: Record<string, string> = {
        CREACION: "ticket-solid",
        ASIGNACION: "user-add",
        TAGGED: "tag",
        ETIQUETAS: "tag",
        EN_TRABAJO: "in-progress",
        CAMBIO_ESTADO: "hourglass-half-solid",
        COMPLETADO: "check-solid",
    };

    const v_mapaColorFondoIcono: Record<string, string> = {
        CREACION: "#A9DAFF",
        ASIGNACION: "#FFEFC8",
        TAGGED: "#D0F4DE",
        ETIQUETAS: "#D0F4DE",
        EN_TRABAJO: "#FFEFC8",
        CAMBIO_ESTADO: "#FCAB64",
        COMPLETADO: "#D0F4DE",
    };

    const v_mapaColorIcono: Record<string, string> = {
        CREACION: "#82BCE9",
        ASIGNACION: "#FFCD52",
        TAGGED: "#93EDB6",
        ETIQUETAS: "#93EDB6",
        EN_TRABAJO: "#FFCD52",
        CAMBIO_ESTADO: "#FCD29F",
        COMPLETADO: "#93EDB6",
    };

    const {
        data: v_elementosHistorial,
        loading: v_estaCargandoHistorial,
        error: v_error,
        refetch: fn_recargar,
    } = useObtenerHistorialTicket(ticketId);

    const fn_obtenerTextoAccion = (action: string) => {
        switch (action) {
            case "CREACION":
                return "ha creado el ticket";
            case "ASIGNACION":
                return `asignó el ticket`;
            case "TAGGED":
                return `ha asignado la etiqueta`;
            case "ETIQUETAS":
                return "actualizó las etiquetas";
            case "EN_TRABAJO":
                return "marcó como en progreso el ticket";
            case "CAMBIO_ESTADO":
                return "cambió el estado del ticket";
            case "COMPLETADO":
                return "finalizó el ticket";
            default:
                return "";
        }
    };

    const fn_obtenerConvertidorMarcaTiempo = (timestamp: string) => {
        // Si la fecha es de hoy, colocar "Hoy, HH:mm"; ayera, colocar "Ayer, HH:mm"; si es de hace más de un día, colocar "Mes, DD, YYYY"
        const v_ahora = new Date();
        const v_fechaMensaje = new Date(timestamp);
        const v_tiempoDiferencia = v_ahora.getTime() - v_fechaMensaje.getTime();
        const v_diasDiferencia = Math.floor(v_tiempoDiferencia / (1000 * 60 * 60 * 24));
        if (v_diasDiferencia === 0) {
            return `Hoy, ${v_fechaMensaje.getHours()}:${v_fechaMensaje.getMinutes().toString().padStart(2, "0")}`;
        } else if (v_diasDiferencia === 1) {
            return `Ayer, ${v_fechaMensaje.getHours()}:${v_fechaMensaje.getMinutes().toString().padStart(2, "0")}`;
        } else {
            return `${v_fechaMensaje.toLocaleString("default", { month: "long" })} ${v_fechaMensaje.getDate()}, ${v_fechaMensaje.getFullYear()}`;
        }
    };

    const fn_dibujarTextoElementoHistorial = (item: TicketHistorial) => {
        return (
            <div className={styles.textContainer}>
                <Texto className={styles.user}>{item.usuarioId} </Texto>
                <Texto className={styles.action}>{fn_obtenerTextoAccion(item.accion)} </Texto>
                {item.tag && (
                    <div className={styles.tag}>
                        <Texto className={styles.tagName}>{item.tag}</Texto> a el ticket
                    </div>
                )}
                <Texto className={styles.ticket}> #{item.ticketId}</Texto>
                {item.status && (
                    <div className={styles.status}>
                        , en estado de <Texto className={styles.statusName}>{item.status}</Texto>
                    </div>
                )}
                {item.asignado_a && (
                    <div className={styles.assignedTo}>
                        {" "}
                        a <Texto className={styles.assignedToName}>{item.asignado_a}</Texto>
                    </div>
                )}
            </div>
        );
    };

    if (variant === "table") {
        const v_acciones: Record<string, string> = {
            CREACION: "Creado",
            ASIGNACION: "Asignado",
            TAGGED: "Etiquetado",
            ETIQUETAS: "Clasificación actualizada",
            ESTADO: "Cambio de estado",
            EN_TRABAJO: "En trabajo",
            CAMBIO_ESTADO: "Cambio de estado",
            COMPLETADO: "Completado",
            CANCELACION: "Cancelado",
        };
        const v_filas = v_elementosHistorial.filter((item) =>
            [
                v_acciones[item.accion] || item.accion,
                actorNames[item.usuarioId] || String(item.usuarioId),
                item.valorAnterior,
                item.valorNuevo,
                item.asignado_a,
                item.status,
                item.tag,
            ]
                .join(" ")
                .toLocaleLowerCase("es")
                .includes(v_consulta.trim().toLocaleLowerCase("es")),
        );
        return (
            <section className={styles.tableView} aria-label="Historial del ticket">
                <div className={styles.toolbar}>
                    <input
                        type="search"
                        aria-label="Buscar en el historial"
                        placeholder="Buscar en el historial"
                        value={v_consulta}
                        onChange={(event) => fn_asignarConsulta(event.target.value)}
                    />
                    <button onClick={() => void fn_recargar()} disabled={v_estaCargandoHistorial}>
                        Actualizar historial
                    </button>
                </div>
                {v_error && (
                    <p role="alert" className={styles.error}>
                        No se pudo consultar el historial. Reintenta la consulta.
                    </p>
                )}
                {v_estaCargandoHistorial && <Esqueleto variant="list" rows={3} label="Cargando historial…" />}
                <div className={styles.tableRegion}>
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Actor</th>
                                <th>Acción</th>
                                <th>Detalle</th>
                            </tr>
                        </thead>
                        <tbody>
                            {v_filas.map((item) => (
                                <tr key={item.id}>
                                    <td>{fn_obtenerFechaVisualizacion(item.fecha)}</td>
                                    <td>{actorNames[item.usuarioId] || `Usuario #${item.usuarioId}`}</td>
                                    <td>{v_acciones[item.accion] || item.accion.replaceAll("_", " ")}</td>
                                    <td>
                                        {item.accion === "ETIQUETAS"
                                            ? `${item.valorAnterior || "Sin etiquetas"} → ${item.valorNuevo || "Sin etiquetas"}`
                                            : item.asignado_a ||
                                              item.status ||
                                              item.tag ||
                                              (item.valorAnterior || item.valorNuevo
                                                  ? `${item.valorAnterior || "—"} → ${item.valorNuevo || "—"}`
                                                  : "—")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {!v_estaCargandoHistorial && !v_error && !v_filas.length && (
                    <p className={styles.empty}>
                        {v_consulta
                            ? "No hay coincidencias en el historial."
                            : "No hay movimientos registrados para este ticket."}
                    </p>
                )}
                <p className={styles.count}>
                    {v_filas.length} movimientos · Se conserva la trazabilidad de cada actuación.
                </p>
            </section>
        );
    }
    return (
        <div className={`${styles.HistoryMessage} ${className}`}>
            <Titulo>Historial</Titulo>
            {v_estaCargandoHistorial ? (
                <Esqueleto variant="list" rows={3} label="Cargando historial…" />
            ) : v_elementosHistorial.length === 0 ? (
                <p>No hay historial disponible para este ticket.</p>
            ) : (
                v_elementosHistorial.map((item, index) => (
                    <div key={index} className={styles.historyItemContainer}>
                        <div key={index} className={styles.historyItem}>
                            <Icono
                                name={v_mapaIcono[item.accion] || "file"}
                                backgroundColor={v_mapaColorFondoIcono[item.accion]}
                                color={v_mapaColorIcono[item.accion]}
                                variant="status"
                                className={styles.icon}
                            />
                            <div className={styles.content}>
                                {fn_dibujarTextoElementoHistorial(item)}
                                <Texto variant="caption" className={styles.timestamp}>
                                    {fn_obtenerConvertidorMarcaTiempo(item.fecha)}
                                </Texto>
                            </div>
                        </div>
                        {index < v_elementosHistorial.length - 1 && <div className={styles.conector} />}
                    </div>
                ))
            )}
        </div>
    );
};

export default MensajeHistorial;
