import React, { useId, useState } from "react";
import Link from "next/link";
import { ChipEstadoTicket } from "@/features/tickets/componentes/ChipEstadoTicket";
import type { EstadoChip } from "@/features/tickets/componentes/ChipEstadoTicket/tipos";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import { VisorArchivo, type ArchivoVisto } from "@/components/organisms/VisorArchivo/VisorArchivo";

import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { Archivo } from "@/components/atoms/Archivo";
import { Boton } from "@/components/atoms/Boton";

import { Chat } from "@/features/tickets/componentes/Chat";
import { MensajeHistorial } from "@/features/tickets/componentes/MensajeHistorial";

import { useAlmacenAutenticacion } from "@/compartido/estado/useAlmacenAutenticacion";

import { useObtenerTicketPorId } from "@/features/tickets/hooks/useObtenerTicketPorId";
import { useObtenerCatalogoEtiquetaTicket } from "@/features/tickets/hooks/useObtenerCatalogoEtiquetaTicket";
import { useActualizarTicket } from "@/features/tickets/hooks/useActualizarTicket";
import { useObtenerAdjuntosTicket } from "@/features/tickets/hooks/useObtenerAdjuntosTicket";

import styles from "./DetalleTicket.module.scss";
import { PropsDetalleTicket } from "./tipos";
import { VisorMarkdown } from "@/components/atoms/VisorMarkdown";
import { ClasificacionTicket } from "./ClasificacionTicket";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const ContenidoDetalleTicket: React.FC<PropsDetalleTicket> = ({
    ticketId,
    isOpen,
    onClose,
    onTicketUpdated,
    presentation = "dialog",
    returnHref = "/mis-tickets",
}) => {
    const [v_pestana, fn_asignarPestana] = useState("conversacion");
    const [v_errorAccion, fn_asignarErrorAccion] = useState("");
    const [v_archivoVisto, fn_asignarArchivoVisto] = useState<ArchivoVisto | null>(null);
    const v_idPestanas = useId();
    const v_rol = useAlmacenAutenticacion((state) => state.getRole());
    const { data: v_plataforma } = usePlataforma();
    const { updateTicket: fn_actualizarTicket, loading: v_estaActualizando } = useActualizarTicket();
    const {
        data: v_datosTicket,
        loading: v_estaCargandoTicket,
        error: v_errorTicket,
        refetch: fn_recargarTicket,
    } = useObtenerTicketPorId(ticketId);
    const {
        data: v_adjuntosTicket,
        loading: v_estaCargandoAdjuntosTicket,
        error: v_errorAdjuntos,
        refetch: fn_recargarAdjuntos,
    } = useObtenerAdjuntosTicket(ticketId);
    const {
        data: v_catalogoEtiqueta,
        error: v_errorCatalogo,
        loading: v_estaCargandoCatalogo,
        refetch: fn_recargarCatalogo,
    } = useObtenerCatalogoEtiquetaTicket();
    const [v_conteoEtiqueta, fn_asignarConteoEtiqueta] = useState<number | null>(null),
        [v_estaEtiquetaModificada, fn_asignarEstaEtiquetaModificada] = useState(false),
        [v_estaEtiquetaOcupada, fn_asignarEstaEtiquetaOcupada] = useState(false),
        [v_historialRevision, fn_asignarHistorialRevision] = useState(0);

    const fn_manejarEnCancelacionTicket = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        fn_asignarErrorAccion("");
        try {
            const v_actualizado = await fn_actualizarTicket(ticketId, { estadoId: 4 });
            if (!v_actualizado) throw new Error("ACTUALIZACION_NO_CONFIRMADA");
            onTicketUpdated?.();
            onClose();
        } catch (err) {
            fn_asignarErrorAccion(
                "No se pudo actualizar el ticket. Conservamos la información para que reintentes.",
            );
            console.error("Error cancelando ticket:", err);
        }
    };

    const fn_manejarEnProcesoTicket = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        fn_asignarErrorAccion("");
        try {
            const v_actualizado = await fn_actualizarTicket(ticketId, { estadoId: 3 });
            if (!v_actualizado) throw new Error("ACTUALIZACION_NO_CONFIRMADA"); // En trabajo
            onTicketUpdated?.();
            onClose();
        } catch (err) {
            fn_asignarErrorAccion(
                "No se pudo actualizar el ticket. Conservamos la información para que reintentes.",
            );
            console.error("Error poniendo ticket en proceso:", err);
        }
    };

    const fn_manejarEnFinTicket = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        fn_asignarErrorAccion("");
        try {
            const v_actualizado = await fn_actualizarTicket(ticketId, { estadoId: 5 });
            if (!v_actualizado) throw new Error("ACTUALIZACION_NO_CONFIRMADA"); // Completado
            onTicketUpdated?.();
            onClose();
        } catch (err) {
            fn_asignarErrorAccion(
                "No se pudo actualizar el ticket. Conservamos la información para que reintentes.",
            );
            console.error("Error finalizando ticket:", err);
        }
    };

    const v_codigo = v_datosTicket?.codigo?.trim();
    const v_codigoTicket = v_codigo && !/^(null|undefined)$/i.test(v_codigo) ? v_codigo : "#" + ticketId;
    const v_estadoTicket = v_datosTicket?.estadoNombre?.toLowerCase();
    const v_idEstado = Number(v_datosTicket?.estadoId);
    const v_puedeAtender = v_plataforma
        ? v_plataforma.actor.admin ||
          (v_plataforma.capabilities.attend &&
              Number(v_datosTicket?.usuarioAsignadoId) === v_plataforma.actor.id)
        : v_rol !== "USUARIO";
    const v_puedeGestionarEtiquetas = Boolean(
        v_plataforma && [2, 3].includes(v_idEstado) && v_datosTicket?.usuarioAsignadoId && v_puedeAtender,
    );
    const v_puedeCancelar =
        [1, 2, 3].includes(v_idEstado) &&
        (v_plataforma
            ? v_plataforma.actor.admin ||
              (Number(v_datosTicket?.usuarioCreadorId) === v_plataforma.actor.id &&
                  !v_datosTicket?.usuarioAsignadoId)
            : !["asignado"].includes(v_estadoTicket || ""));
    const v_puedeIniciar = v_idEstado === 2 && v_puedeAtender;
    const v_puedeResolver = v_idEstado === 3 && v_puedeAtender;

    const v_estado = v_estadoTicket?.replaceAll(" ", "_") as EstadoChip | undefined;
    const v_pestanas = [
        { id: "conversacion", label: "Conversación" },
        { id: "historial", label: "Historial" },
        { id: "archivos", label: "Archivos" },
    ];
    const v_archivos = (
        <>
            {v_estaCargandoAdjuntosTicket ? (
                <Esqueleto variant="list" rows={2} label="Cargando archivos…" />
            ) : v_errorAdjuntos ? (
                <div role="alert" className={styles.error}>
                    No se pudieron cargar los archivos.{" "}
                    <button onClick={() => void fn_recargarAdjuntos()}>Reintentar archivos</button>
                </div>
            ) : v_adjuntosTicket.length ? (
                <div className={styles.files}>
                    {v_adjuntosTicket.map((file) => (
                        <Archivo
                            key={file.id}
                            id={file.id}
                            name={file.nombreArchivo || "Archivo adjunto"}
                            onClick={() =>
                                fn_asignarArchivoVisto({
                                    id: file.id,
                                    name: file.nombreArchivo || "Archivo adjunto",
                                })
                            }
                            variant="outlined"
                        />
                    ))}
                </div>
            ) : (
                <p className={styles.muted}>No hay archivos adjuntos.</p>
            )}
        </>
    );
    // Acciones del ticket fijas al pie, con la misma lógica de etiquetas.
    const v_necesitaEtiquetas =
        v_puedeResolver && (v_conteoEtiqueta === null || v_conteoEtiqueta === 0 || v_estaEtiquetaModificada);
    const v_acciones = (v_puedeIniciar || v_puedeResolver || v_puedeCancelar) && (
        <>
            {v_puedeCancelar && (
                <Boton
                    color="danger"
                    variant="outlined"
                    onClick={fn_manejarEnCancelacionTicket}
                    state={v_estaActualizando ? "loading" : "default"}
                >
                    Cancelar ticket
                </Boton>
            )}
            {v_puedeIniciar && (
                <Boton
                    onClick={fn_manejarEnProcesoTicket}
                    state={
                        v_estaActualizando
                            ? "loading"
                            : v_estaEtiquetaModificada || v_estaEtiquetaOcupada
                              ? "disabled"
                              : "default"
                    }
                >
                    Iniciar atención
                </Boton>
            )}
            {v_puedeResolver && (
                <Boton
                    onClick={fn_manejarEnFinTicket}
                    state={
                        v_estaActualizando
                            ? "loading"
                            : v_necesitaEtiquetas || v_estaEtiquetaOcupada
                              ? "disabled"
                              : "default"
                    }
                >
                    Resolver ticket
                </Boton>
            )}
        </>
    );
    const v_contenido = (
        <div className={`${styles.ticketDetailContainer} ${styles.sheet}`}>
            {presentation === "page" && (
                <nav className={styles.breadcrumb} aria-label="Ruta del ticket">
                    <Link href={returnHref}>Tickets</Link>
                    <span aria-hidden="true">/</span>
                    <span>{v_codigoTicket}</span>
                </nav>
            )}
            <header className={styles.sheetHead}>
                <span className={styles.sheetIcon} aria-hidden="true">
                    <IconoEspacio name="ticket-solid" size={20} />
                </span>
                <div className={styles.sheetTitles}>
                    <div className={styles.sheetKind}>
                        Ticket
                        {v_datosTicket?.categoriaNombre ? ` · ${v_datosTicket.categoriaNombre}` : ""}
                        {v_datosTicket && (
                            <ChipEstadoTicket state={v_estado} label={v_datosTicket.estadoNombre} />
                        )}
                    </div>
                    {presentation === "page" ? (
                        <h1>{v_datosTicket ? v_datosTicket.titulo : `Ticket #${ticketId}`}</h1>
                    ) : (
                        <h2>
                            {v_datosTicket
                                ? `${v_codigoTicket} · ${v_datosTicket.titulo}`
                                : `Ticket #${ticketId}`}
                        </h2>
                    )}
                    {v_datosTicket && (
                        <p className={styles.sheetSub}>
                            Solicitado por{" "}
                            {v_datosTicket.creador?.nombre || v_datosTicket.usuarioCreadorNombre} ·{" "}
                            {fn_obtenerFechaVisualizacion(v_datosTicket.fechaCreacion)}
                        </p>
                    )}
                </div>
                <button
                    type="button"
                    className={styles.sheetClose}
                    onClick={onClose}
                    aria-label={
                        presentation === "page" ? "Volver al listado de tickets" : "Cerrar detalle del ticket"
                    }
                >
                    ×
                </button>
            </header>
            {v_archivoVisto && (
                <VisorArchivo
                    key={v_archivoVisto.id}
                    ticketId={ticketId}
                    file={v_archivoVisto}
                    onClose={() => fn_asignarArchivoVisto(null)}
                />
            )}
            {v_errorAccion && (
                <p className={styles.error} role="alert">
                    {v_errorAccion}{" "}
                    <button onClick={() => void fn_recargarTicket()}>Actualizar detalle</button>
                </p>
            )}
            {v_estaCargandoTicket && !v_datosTicket ? (
                <Esqueleto variant="detail" label="Cargando detalles del ticket…" />
            ) : v_errorTicket ? (
                <div role="alert" className={styles.error}>
                    No fue posible consultar este ticket.{" "}
                    <button onClick={() => void fn_recargarTicket()}>Reintentar ticket</button>
                </div>
            ) : !v_datosTicket ? (
                <div className={styles.card}>No se encontraron detalles para este ticket.</div>
            ) : (
                <div className={styles.content}>
                    <section className={styles.mainPanel} aria-label="Seguimiento del ticket">
                        <div className={styles.tabs} role="tablist" aria-label="Vistas del ticket">
                            {v_pestanas.map((item, index) => (
                                <button
                                    key={item.id}
                                    id={v_idPestanas + "-" + item.id}
                                    role="tab"
                                    aria-selected={v_pestana === item.id}
                                    aria-controls={v_idPestanas + "-panel-" + item.id}
                                    tabIndex={v_pestana === item.id ? 0 : -1}
                                    onClick={() => fn_asignarPestana(item.id)}
                                    onKeyDown={(event) => {
                                        const v_siguiente =
                                            event.key === "ArrowRight"
                                                ? (index + 1) % v_pestanas.length
                                                : event.key === "ArrowLeft"
                                                  ? (index + v_pestanas.length - 1) % v_pestanas.length
                                                  : event.key === "Home"
                                                    ? 0
                                                    : event.key === "End"
                                                      ? v_pestanas.length - 1
                                                      : -1;
                                        if (v_siguiente < 0) return;
                                        event.preventDefault();
                                        fn_asignarPestana(v_pestanas[v_siguiente].id);
                                        document
                                            .getElementById(v_idPestanas + "-" + v_pestanas[v_siguiente].id)
                                            ?.focus();
                                    }}
                                >
                                    {item.label}
                                    {item.id === "archivos" && v_adjuntosTicket.length > 0 && (
                                        <span className={styles.tabCount}>{v_adjuntosTicket.length}</span>
                                    )}
                                </button>
                            ))}
                        </div>
                        <div
                            id={v_idPestanas + "-panel-conversacion"}
                            role="tabpanel"
                            aria-labelledby={v_idPestanas + "-conversacion"}
                            hidden={v_pestana !== "conversacion"}
                        >
                            <div className={styles.description}>
                                <h3>Descripción de la solicitud</h3>
                                <VisorMarkdown content={v_datosTicket.descripcion} />
                            </div>
                            <Chat
                                ticketId={ticketId}
                                classname={styles.chat}
                                onOpenFile={fn_asignarArchivoVisto}
                            />
                        </div>
                        <div
                            id={v_idPestanas + "-panel-historial"}
                            role="tabpanel"
                            aria-labelledby={v_idPestanas + "-historial"}
                            hidden={v_pestana !== "historial"}
                        >
                            <MensajeHistorial
                                key={v_historialRevision}
                                ticketId={ticketId}
                                variant="table"
                                actorNames={{
                                    [v_datosTicket.usuarioCreadorId]:
                                        v_datosTicket.creador?.nombre || v_datosTicket.usuarioCreadorNombre,
                                    ...(v_datosTicket.asignado && v_datosTicket.usuarioAsignadoId
                                        ? {
                                              [v_datosTicket.usuarioAsignadoId]:
                                                  v_datosTicket.asignado.nombre,
                                          }
                                        : {}),
                                }}
                            />
                        </div>
                        <div
                            id={v_idPestanas + "-panel-archivos"}
                            role="tabpanel"
                            aria-labelledby={v_idPestanas + "-archivos"}
                            hidden={v_pestana !== "archivos"}
                            className={styles.filesPanel}
                        >
                            <h3>Archivos del ticket</h3>
                            {v_archivos}
                        </div>
                    </section>
                    {
                        <aside className={styles.sidePanel} aria-label="Información del ticket">
                            <dl className={styles.sideFacts}>
                                <div>
                                    <dt>Asignado a</dt>
                                    <dd>
                                        {v_datosTicket.asignado?.nombre ||
                                            v_datosTicket.usuarioAsignadoNombre ||
                                            "Sin asignar"}
                                    </dd>
                                </div>
                                <div>
                                    <dt>Prioridad</dt>
                                    <dd>{v_datosTicket.prioridadNombre || "—"}</dd>
                                </div>
                                <div>
                                    <dt>Creado por</dt>
                                    <dd>
                                        {v_datosTicket.creador?.nombre || v_datosTicket.usuarioCreadorNombre}
                                    </dd>
                                </div>
                                <div>
                                    <dt>Creado</dt>
                                    <dd>{fn_obtenerFechaVisualizacion(v_datosTicket.fechaCreacion)}</dd>
                                </div>
                            </dl>
                            <section className={styles.sideSection} aria-label="Clasificación del trabajo">
                                <h3>Clasificación del trabajo</h3>
                                {v_estaCargandoCatalogo && (
                                    <Esqueleto
                                        variant="lines"
                                        rows={2}
                                        label="Cargando catálogo de etiquetas…"
                                    />
                                )}
                                {v_errorCatalogo && (
                                    <div role="alert">
                                        <p>No se pudo cargar el catálogo de etiquetas.</p>
                                        <Boton variant="outlined" onClick={() => void fn_recargarCatalogo()}>
                                            Reintentar catálogo
                                        </Boton>
                                    </div>
                                )}
                                <ClasificacionTicket
                                    catalogReady={!v_estaCargandoCatalogo && !v_errorCatalogo}
                                    onCatalogChanged={fn_recargarCatalogo}
                                    ticketId={ticketId}
                                    catalog={v_catalogoEtiqueta}
                                    editable={
                                        v_puedeGestionarEtiquetas &&
                                        !v_errorCatalogo &&
                                        !v_estaCargandoCatalogo
                                    }
                                    admin={Boolean(v_plataforma?.actor.admin)}
                                    onDirtyChange={fn_asignarEstaEtiquetaModificada}
                                    onBusyChange={fn_asignarEstaEtiquetaOcupada}
                                    onCountChange={fn_asignarConteoEtiqueta}
                                    onSaved={async () => {
                                        fn_asignarErrorAccion("");
                                        fn_asignarHistorialRevision((value) => value + 1);
                                    }}
                                />
                            </section>
                        </aside>
                    }
                </div>
            )}
            {v_datosTicket && (v_acciones || v_necesitaEtiquetas) && (
                <footer className={styles.sheetFoot}>
                    <p>
                        {v_necesitaEtiquetas
                            ? "Guarda al menos una etiqueta de trabajo antes de resolver el ticket."
                            : "Los cambios de estado quedan en el historial del ticket."}
                    </p>
                    <div className={styles.sheetActions}>{v_acciones}</div>
                </footer>
            )}
        </div>
    );
    return presentation === "page" ? (
        v_contenido
    ) : (
        <VentanaEmergente
            isOpen={isOpen}
            onClose={onClose}
            position="center"
            className={`${styles.popOver} ${styles.popOverProposal}`}
        >
            {v_contenido}
        </VentanaEmergente>
    );
};

const DetalleTicket: React.FC<PropsDetalleTicket> = (props) =>
    props.isOpen && props.ticketId ? <ContenidoDetalleTicket key={props.ticketId} {...props} /> : null;

export default DetalleTicket;
