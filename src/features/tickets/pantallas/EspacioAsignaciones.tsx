"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
    fn_obtenerClavePlataforma,
    fn_obtenerMensajeErrorConsulta,
    useConsultaPlataforma,
} from "@/compartido/plataforma/consulta";
import { fn_obtenerTonoEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { CampoPlataforma } from "@/components/molecules/CampoPlataforma/CampoPlataforma";
import { DetalleTicket } from "@/features/tickets/componentes/DetalleTicket";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_ejecutarComandoPlataforma, fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import type { ResultadoPagina } from "@/compartido/plataforma/tipos";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import queue from "./ResumenCola.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";
type Ticket = {
    id: number;
    codigo: string;
    titulo: string;
    estado: number;
    creador: string;
    asignado: string | null;
    asignadoId: number | null;
    equipoId: string;
    version: number;
    alerta: string | null;
    asignadoEn: string | null;
    atendidoEn: string | null;
    minutosAlerta: number;
    fechaAsignacionConocida: boolean;
};
const ETIQUETA_ESTADO: Record<number, string> = {
    1: "Sin asignar",
    2: "Asignado",
    3: "En atención",
    4: "Cancelado",
    5: "Resuelto",
};

export function EspacioAsignaciones() {
    const { data: v_datos } = usePlataforma(),
        [v_alcance, fn_asignarAlcance] = useState(
            v_datos!.capabilities.assign ? "cola" : v_datos!.capabilities.attend ? "asignados" : "creados",
        ),
        [v_filtro, fn_asignarFiltro] = useState("sin-asignar"),
        [v_desplazamiento, fn_asignarDesplazamiento] = useState(0),
        [v_errorAccion, fn_asignarErrorAccion] = useState(""),
        [v_revision, fn_asignarRevision] = useState(0),
        [v_asignando, fn_asignarAsignando] = useState<Ticket | null>(null),
        [v_usuario, fn_asignarUsuario] = useState<unknown>(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_detalle, fn_asignarDetalle] = useState<Ticket | null>(null),
        [v_mensaje, fn_asignarMensaje] = useState("");
    // Los indicadores de la cola funcionan como filtros.
    // Los contadores de la cola usan la misma fuente que la bandeja, así siempre cuadran.
    const v_consultaConteos = useQuery({
        queryKey: [...fn_obtenerClavePlataforma("/tickets/cola/contadores"), v_revision],
        enabled: !!v_datos!.capabilities.assign,
        queryFn: async ({ signal }) => {
            const v_opciones = { signal };
            const fn_obtenerTotal = (estado: string) =>
                fn_consultarPlataforma<ResultadoPagina<Ticket>>(
                    `/tickets?scope=cola&estado=${estado}&limit=1`,
                    v_opciones,
                ).then((r) => r.total);
            const [v_sinAsignar, v_sinPrimeraAtencion, v_m] = await Promise.all([
                fn_obtenerTotal("sin-asignar"),
                fn_obtenerTotal("sin-atencion"),
                fn_consultarPlataforma<{ tickets: { enTrabajo?: number; resueltos?: number } }>(
                    "/metrics?inicio=true",
                    v_opciones,
                ),
            ]);
            return {
                sinAsignar: v_sinAsignar,
                sinPrimeraAtencion: v_sinPrimeraAtencion,
                enTrabajo: v_m.tickets.enTrabajo,
                resueltos: v_m.tickets.resueltos,
            };
        },
    });
    const v_conteos = v_consultaConteos.data ?? null;
    const v_bandeja = useConsultaPlataforma<ResultadoPagina<Ticket>>(
        "/tickets?scope=" +
            v_alcance +
            "&estado=" +
            (v_alcance === "cola" ? v_filtro : "") +
            "&offset=" +
            v_desplazamiento,
        { placeholderData: keepPreviousData, revision: v_revision },
    );
    const v_resultado = v_bandeja.data ?? { items: [], total: 0, offset: 0, limit: 50 };
    const v_estaCargando = v_bandeja.isFetching;
    const v_error = v_errorAccion || fn_obtenerMensajeErrorConsulta(v_bandeja.error);
    async function fn_actuar(row: Ticket, action: string) {
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        try {
            await fn_ejecutarComandoPlataforma(
                "/tickets/" + row.id + "/" + action,
                "POST",
                {
                    version: row.version,
                    ...(action === "assign" ? { usuarioId: v_usuario } : {}),
                },
                v_datos!.actor.admin,
                action === "assign"
                    ? "Asignar " + row.codigo
                    : action === "start"
                      ? "Iniciar atención de " + row.codigo
                      : "Resolver " + row.codigo,
            );
            fn_asignarAsignando(null);
            fn_asignarRevision((n) => n + 1);
            fn_asignarMensaje("El cambio del ticket quedó registrado.");
        } catch (e) {
            fn_asignarErrorAccion(e instanceof Error ? e.message : "No se pudo aplicar el cambio.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    return (
        <section className={styles.page}>
            <div className={styles.toolbar}>
                <p className={styles.muted}>{""}</p>
                <Boton variant="outlined" onClick={() => fn_asignarRevision((n) => n + 1)}>
                    Actualizar
                </Boton>
            </div>
            {v_datos!.capabilities.assign && (
                <div className={queue.strip} role="group" aria-label="Indicadores de la cola">
                    {[
                        {
                            id: "sin-asignar",
                            label: "Sin asignar",
                            value: v_conteos?.sinAsignar,
                            tone: "neutral",
                            hint: "Esperan responsable",
                        },
                        {
                            id: "sin-atencion",
                            label: "Sin primera atención",
                            value: v_conteos?.sinPrimeraAtencion,
                            tone: (v_conteos?.sinPrimeraAtencion || 0) > 0 ? "danger" : "neutral",
                            hint: "Superaron el umbral del equipo",
                        },
                        {
                            id: "todos",
                            label: "Todos los activos",
                            value: undefined,
                            tone: "info",
                            hint: "Toda la bandeja",
                        },
                    ].map((tile) => (
                        <button
                            key={tile.id}
                            type="button"
                            className={queue.tile}
                            data-tone={tile.tone}
                            aria-pressed={v_alcance === "cola" && v_filtro === tile.id}
                            onClick={() => {
                                fn_asignarAlcance("cola");
                                fn_asignarFiltro(tile.id);
                                fn_asignarDesplazamiento(0);
                            }}
                        >
                            <span className={queue.label}>{tile.label}</span>
                            <strong>{tile.value ?? (tile.id === "todos" ? "→" : "—")}</strong>
                            <small>{tile.hint}</small>
                        </button>
                    ))}
                    <div className={queue.tile} data-tone="success" aria-label="Resueltos en 30 días">
                        <span className={queue.label}>Resueltos · 30 días</span>
                        <strong>{v_conteos?.resueltos ?? "—"}</strong>
                        <small>{v_conteos?.enTrabajo ?? 0} en atención ahora</small>
                    </div>
                </div>
            )}
            <div className={styles.listPanel}>
                <nav className={styles.tabs} aria-label="Bandejas de tickets">
                    {v_datos!.capabilities.assign && (
                        <button
                            aria-current={v_alcance === "cola" ? "page" : undefined}
                            onClick={() => {
                                fn_asignarAlcance("cola");
                                fn_asignarDesplazamiento(0);
                            }}
                        >
                            Bandeja de asignación
                        </button>
                    )}
                    {v_datos!.capabilities.attend && (
                        <button
                            aria-current={v_alcance === "asignados" ? "page" : undefined}
                            onClick={() => {
                                fn_asignarAlcance("asignados");
                                fn_asignarDesplazamiento(0);
                            }}
                        >
                            Mis asignados
                        </button>
                    )}
                    <button
                        aria-current={v_alcance === "creados" ? "page" : undefined}
                        onClick={() => {
                            fn_asignarAlcance("creados");
                            fn_asignarDesplazamiento(0);
                        }}
                    >
                        Mis solicitudes
                    </button>
                </nav>
                {false && (
                    <div className={styles.toolbar}>
                        <label className={styles.field}>
                            Mostrar
                            <select
                                className={styles.control}
                                value={v_filtro}
                                onChange={(e) => {
                                    fn_asignarFiltro(e.target.value);
                                    fn_asignarDesplazamiento(0);
                                }}
                            >
                                <option value="sin-asignar">Sin asignar</option>
                                <option value="sin-atencion">Asignados sin primera atención</option>
                                <option value="todos">Todos</option>
                            </select>
                        </label>
                    </div>
                )}
                {v_mensaje && (
                    <p role="status" className={styles.success}>
                        {v_mensaje}
                    </p>
                )}
                {v_error && (
                    <p role="alert" className={styles.error}>
                        {v_error}
                    </p>
                )}
                {v_asignando && (
                    <section className={styles.card + " " + styles.focusCard}>
                        <h3>Asignar {v_asignando.codigo}</h3>
                        <p className={styles.muted}>{v_asignando.titulo}</p>
                        <CampoPlataforma
                            field={{
                                key: "usuarioId",
                                label: "Responsable",
                                lookupPath: "/tickets/" + v_asignando.id + "/assignees",
                                type: "user",
                                required: true,
                            }}
                            value={v_usuario}
                            onChange={fn_asignarUsuario}
                            disabled={v_estaOcupado}
                        />
                        <div className={styles.actions}>
                            <Boton
                                variant="outlined"
                                onClick={() => fn_asignarAsignando(null)}
                                state={v_estaOcupado ? "disabled" : "default"}
                            >
                                Cancelar
                            </Boton>
                            <Boton
                                onClick={() => void fn_actuar(v_asignando, "assign")}
                                state={v_estaOcupado ? "loading" : v_usuario ? "default" : "disabled"}
                            >
                                Asignar ticket
                            </Boton>
                        </div>
                    </section>
                )}
                {v_estaCargando ? (
                    <Esqueleto variant="table" rows={6} label="Consultando la bandeja…" />
                ) : (
                    <div className={styles.tableRegion}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Ticket</th>
                                    <th>Solicitante</th>
                                    <th>Responsable</th>
                                    <th>Seguimiento</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                {v_resultado.items.map((row) => (
                                    <tr key={row.id} className={row.alerta ? styles.rowAlert : undefined}>
                                        <td>
                                            <button
                                                className={styles.link}
                                                onClick={() => fn_asignarDetalle(row)}
                                            >
                                                {row.codigo || "#" + row.id} · {row.titulo}
                                            </button>
                                            <div>
                                                <span
                                                    className={styles.chip}
                                                    data-tone={fn_obtenerTonoEstado(
                                                        ETIQUETA_ESTADO[row.estado],
                                                    )}
                                                >
                                                    {ETIQUETA_ESTADO[row.estado] || "Estado registrado"}
                                                </span>
                                            </div>
                                        </td>
                                        <td>{row.creador}</td>
                                        <td>{row.asignado || "Sin asignar"}</td>
                                        <td>
                                            {row.alerta ? (
                                                <span className={styles.flag}>
                                                    Sin primera atención · Umbral {row.minutosAlerta} min
                                                </span>
                                            ) : row.atendidoEn ? (
                                                "Atendido: " + fn_obtenerFechaVisualizacion(row.atendidoEn)
                                            ) : row.asignadoEn ? (
                                                "Asignado: " + fn_obtenerFechaVisualizacion(row.asignadoEn)
                                            ) : row.asignado ? (
                                                "Asignación histórica sin fecha confirmada"
                                            ) : (
                                                "Pendiente de asignación"
                                            )}
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                {v_alcance === "cola" && ![4, 5].includes(row.estado) && (
                                                    <button
                                                        className={styles.link}
                                                        onClick={() => {
                                                            fn_asignarAsignando(row);
                                                            fn_asignarUsuario(row.asignadoId || "");
                                                        }}
                                                    >
                                                        Asignar
                                                    </button>
                                                )}
                                                {row.asignadoId === v_datos!.actor.id && row.estado === 2 && (
                                                    <button
                                                        className={styles.link}
                                                        disabled={v_estaOcupado}
                                                        onClick={() => void fn_actuar(row, "start")}
                                                    >
                                                        Iniciar atención
                                                    </button>
                                                )}
                                                {row.asignadoId === v_datos!.actor.id && row.estado === 3 && (
                                                    <button
                                                        className={styles.link}
                                                        disabled={v_estaOcupado}
                                                        onClick={() => void fn_actuar(row, "resolve")}
                                                    >
                                                        Resolver
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!v_resultado.items.length && (
                            <p className={styles.card}>No hay tickets en esta bandeja.</p>
                        )}
                    </div>
                )}
                <div className={styles.toolbar}>
                    <p className={styles.muted}>{v_resultado.total} tickets</p>
                    <div className={styles.actions}>
                        <Boton
                            variant="outlined"
                            state={v_desplazamiento ? "default" : "disabled"}
                            onClick={() => fn_asignarDesplazamiento(Math.max(0, v_desplazamiento - 50))}
                        >
                            Anterior
                        </Boton>
                        <Boton
                            variant="outlined"
                            state={v_desplazamiento + 50 < v_resultado.total ? "default" : "disabled"}
                            onClick={() => fn_asignarDesplazamiento(v_desplazamiento + 50)}
                        >
                            Siguiente
                        </Boton>
                    </div>
                </div>
            </div>
            <DetalleTicket
                isOpen={!!v_detalle}
                ticketId={String(v_detalle?.id || "")}
                onClose={() => fn_asignarDetalle(null)}
                onTicketUpdated={() => fn_asignarRevision((n) => n + 1)}
            />
        </section>
    );
}
