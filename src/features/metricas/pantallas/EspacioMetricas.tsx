"use client";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import { useCallback, useEffect, useRef, useState, useEffectEvent } from "react";
import { Boton } from "@/components/atoms/Boton";
import { FiltroPeriodo, fn_formatearPeriodo } from "@/components/molecules/FiltroPeriodo";
import local from "./EspacioMetricas.module.scss";
import { ResumenOperaciones } from "@/features/infraestructura/componentes/ResumenOperaciones";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import { ReporteEtiquetaTicket } from "../../tickets/pantallas/ReporteEtiquetaTicket";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import {
    fn_obtenerConsultaMetricas,
    fn_obtenerOperacionMetrica,
    type SeleccionMetricas,
} from "@/features/metricas/servicios/metricas";
type Metricas = {
    desde: string;
    hasta: string;
    tickets: {
        total: number;
        resueltos: number;
        enTrabajo: number;
        asignados: number;
    };
    aplicaciones: {
        aplicacionId: string;
        aplicacionNombre?: string;
        operacion: string;
        eventos: number;
        cantidad: number;
    }[];
    registros: {
        id: string;
        aplicacionId: string;
        aplicacionNombre?: string;
        usuarioId: number;
        operacion: string;
        recurso: string;
        cantidad: number;
        fecha: string;
    }[];
    totalRegistros?: number;
    offset?: number;
    limiteDetalle: number;
};
export function EspacioMetricas() {
    const { data: v_datos } = usePlataforma(),
        [v_seleccion, fn_asignarSeleccion] = useState<SeleccionMetricas>({
            from: fn_obtenerDiaGuatemala(new Date(Date.now() - 30 * 86400000)),
            to: fn_obtenerDiaGuatemala(),
            // Administración abre con su equipo de Informática, no con «Mis métricas».
            team:
                v_datos?.capabilities.teamMetrics && v_datos.actor.admin
                    ? v_datos.defaultTicketTeamId || ""
                    : "",
        }),
        [v_metricas, fn_asignarMetricas] = useState<Metricas | null>(null),
        [v_estaCargando, fn_asignarEstaCargando] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_desplazamiento, fn_asignarDesplazamiento] = useState(0);
    const v_solicitud = useRef<AbortController | null>(null);
    const v_actual = useRef(v_seleccion);
    const [v_seccion, fn_asignarSeccion] = useState<"activity" | "labels">("activity");
    const [v_aplicado, fn_asignarAplicado] = useState<SeleccionMetricas | null>(null);
    async function fn_cargar(page = 0, next: SeleccionMetricas = v_seleccion) {
        let v_ruta: string;
        try {
            v_ruta = fn_obtenerConsultaMetricas(next, page);
        } catch (e) {
            fn_asignarError(e instanceof Error ? e.message : "Selecciona un periodo válido.");
            return;
        }
        v_solicitud.current?.abort();
        const v_controlador = new AbortController();
        v_solicitud.current = v_controlador;
        fn_asignarEstaCargando(true);
        fn_asignarError("");
        try {
            const v_resultado = await fn_consultarPlataforma<Metricas>(v_ruta, {
                signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(45000)]),
            });
            if (
                !v_resultado.tickets ||
                !Array.isArray(v_resultado.aplicaciones) ||
                !Array.isArray(v_resultado.registros)
            )
                throw Error("No se pudo interpretar el reporte de métricas.");
            if (v_controlador.signal.aborted) return;
            fn_asignarMetricas(v_resultado);
            fn_asignarAplicado(next);
            fn_asignarDesplazamiento(page);
        } catch (e) {
            if (!v_controlador.signal.aborted)
                fn_asignarError(e instanceof Error ? e.message : "No se pudieron cargar las métricas.");
        } finally {
            if (!v_controlador.signal.aborted) fn_asignarEstaCargando(false);
        }
    }
    // Carga inicial con el periodo por defecto; después cada filtro se aplica al cambiar.
    const fn_cargarEnMontaje = useEffectEvent(() => void fn_cargar());
    useEffect(() => {
        fn_cargarEnMontaje();
        const v_actual = v_solicitud;
        return () => v_actual.current?.abort();
    }, []);
    // Cada filtro se aplica al cambiar; la última selección vive en un ref
    // para que el callback del periodo sea estable.
    const fn_aplicar = useCallback((patch: Partial<SeleccionMetricas>) => {
        const v_siguiente = { ...v_actual.current, ...patch };
        v_actual.current = v_siguiente;
        fn_asignarSeleccion(v_siguiente);
        void fn_cargar(0, v_siguiente);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const fn_aplicarPeriodo = useCallback(
        (from: string, to: string) => fn_aplicar({ from, to }),
        [fn_aplicar],
    );
    const v_equipos = (v_datos?.teams || []).filter(
        (t) =>
            v_datos!.actor.admin ||
            v_datos!.memberships.some((m) => m.equipoId === t.id && m.funcion === "JEFATURA"),
    );
    const fn_obtenerNombreAlcance = (team: string) =>
        team ? v_equipos.find((t) => t.id === team)?.nombre || "Equipo seleccionado" : "Mis métricas";
    const v_secciones = v_datos?.actor.admin && (
        <nav className={styles.tabs} aria-label="Secciones de métricas">
            <button
                type="button"
                aria-current={v_seccion === "activity" ? "page" : undefined}
                onClick={() => fn_asignarSeccion("activity")}
            >
                Atención y actividad
            </button>
            <button
                type="button"
                aria-current={v_seccion === "labels" ? "page" : undefined}
                onClick={() => fn_asignarSeccion("labels")}
            >
                Por técnico y etiqueta
            </button>
        </nav>
    );
    if (v_seccion === "labels" && v_datos?.actor.admin)
        return (
            <section className={styles.page}>
                {v_secciones}
                <ReporteEtiquetaTicket />
            </section>
        );
    const v_t = v_metricas?.tickets;
    const v_otros = v_t ? Math.max(0, v_t.total - v_t.resueltos - v_t.enTrabajo - v_t.asignados) : 0;
    const v_partes = v_t
        ? [
              { key: "resueltos", label: "Resueltos", value: v_t.resueltos },
              { key: "atencion", label: "En atención", value: v_t.enTrabajo },
              { key: "asignados", label: "Asignados", value: v_t.asignados },
              { key: "otros", label: "Sin asignar u otros", value: v_otros },
          ]
        : [];
    const fn_compartir = (v: number) => (v_t && v_t.total ? Math.round((v / v_t.total) * 100) : 0);
    const v_operaciones = [...(v_metricas?.aplicaciones || [])].sort((a, b) => b.cantidad - a.cantidad);
    const v_operacionMax = Math.max(1, ...v_operaciones.map((o) => o.cantidad));
    const v_registrosTotal = v_metricas ? (v_metricas.totalRegistros ?? v_metricas.registros.length) : 0;
    return (
        <section className={styles.page}>
            {v_secciones}
            {/* Título accesible; visualmente lo cubren el h1 y la pestaña activa. */}
            <h2 className={styles.srOnly}>Métricas de atención y actividad</h2>
            <div className={local.filters} role="search" aria-label="Filtros de métricas">
                <FiltroPeriodo from={v_seleccion.from} to={v_seleccion.to} onChange={fn_aplicarPeriodo} />
                {v_datos!.capabilities.teamMetrics && (
                    <label className={local.scope}>
                        <span>Alcance</span>
                        <select
                            value={v_seleccion.team}
                            onChange={(e) => fn_aplicar({ team: e.target.value })}
                        >
                            <option value="">Mis métricas</option>
                            {v_equipos.map((team) => (
                                <option key={team.id} value={team.id}>
                                    {team.nombre}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                <Boton
                    variant="outlined"
                    className={local.refresh}
                    state={v_estaCargando ? "loading" : "default"}
                    onClick={() => void fn_cargar(0, v_aplicado || v_seleccion)}
                >
                    Actualizar
                </Boton>
            </div>
            <p className={local.caption} role="status">
                {v_estaCargando
                    ? "Consultando métricas…"
                    : v_aplicado
                      ? `${fn_formatearPeriodo(v_aplicado.from, v_aplicado.to)} · ${fn_obtenerNombreAlcance(v_aplicado.team)} · Hora de Guatemala`
                      : ""}
            </p>
            {v_error && (
                <p role="alert" className={styles.error}>
                    {v_error}
                    {v_metricas && " Se conservan los resultados de la última consulta."}
                </p>
            )}
            {v_metricas && v_t && (
                <div className={local.results} aria-busy={v_estaCargando}>
                    <section className={local.panel} aria-labelledby="metricas-tickets">
                        <header className={local.panelHeader}>
                            <h3 id="metricas-tickets">Tickets creados en el periodo</h3>
                            <p>Estado actual de las solicitudes registradas en estas fechas.</p>
                        </header>
                        <dl className={local.kpis}>
                            <div className={local.kpiMain}>
                                <dt>Tickets creados</dt>
                                <dd>{v_t.total}</dd>
                            </div>
                            {v_partes.slice(0, 3).map((part) => (
                                <div key={part.key}>
                                    <dt>
                                        <span
                                            className={local.swatch}
                                            data-part={part.key}
                                            aria-hidden="true"
                                        />
                                        {part.label}
                                    </dt>
                                    <dd>
                                        {part.value}
                                        {v_t.total > 0 && <small>{fn_compartir(part.value)}%</small>}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        {v_t.total > 0 && (
                            <div className={local.distribution}>
                                <div
                                    className={local.bar}
                                    role="img"
                                    aria-label={
                                        "Distribución: " +
                                        v_partes
                                            .map((p) => `${p.label} ${p.value} (${fn_compartir(p.value)}%)`)
                                            .join(", ")
                                    }
                                >
                                    {v_partes
                                        .filter((p) => p.value > 0)
                                        .map((p) => (
                                            <span
                                                key={p.key}
                                                data-part={p.key}
                                                style={{ flexGrow: p.value }}
                                                title={`${p.label}: ${p.value} (${fn_compartir(p.value)}%)`}
                                            />
                                        ))}
                                </div>
                                <ul className={local.legend}>
                                    {v_partes.map((p) => (
                                        <li key={p.key}>
                                            <span
                                                className={local.swatch}
                                                data-part={p.key}
                                                aria-hidden="true"
                                            />
                                            {p.label} <strong>{p.value}</strong>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </section>
                    <section className={local.panel} aria-labelledby="metricas-operaciones">
                        <header className={local.panelHeader}>
                            <h3 id="metricas-operaciones">Operaciones en aplicaciones</h3>
                            <p>
                                Operaciones confirmadas por cada servicio. Las visitas a pantallas no cuentan.
                            </p>
                        </header>
                        {v_operaciones.length ? (
                            <ol className={local.ranking}>
                                {v_operaciones.map((item) => (
                                    <li
                                        key={item.aplicacionId + item.operacion}
                                        title={`${fn_obtenerOperacionMetrica(item.operacion)} · ${item.aplicacionNombre || "Aplicación autorizada"}: ${item.cantidad}`}
                                    >
                                        <div className={local.rankingText}>
                                            <span>{fn_obtenerOperacionMetrica(item.operacion)}</span>
                                            <small>{item.aplicacionNombre || "Aplicación autorizada"}</small>
                                        </div>
                                        <div className={local.rankingTrack} aria-hidden="true">
                                            <span
                                                style={{
                                                    width: `${(item.cantidad / v_operacionMax) * 100}%`,
                                                }}
                                            />
                                        </div>
                                        <strong>{item.cantidad}</strong>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className={local.empty}>
                                No hay operaciones confirmadas en este periodo y alcance.
                            </p>
                        )}
                    </section>
                    {v_aplicado && <ResumenOperaciones from={v_aplicado.from} to={v_aplicado.to} />}
                    <section className={local.panel + " " + local.wide} aria-labelledby="actividad">
                        <header className={local.panelHeader + " " + local.panelHeaderRow}>
                            <div>
                                <h3 id="actividad">Registros que forman los indicadores</h3>
                                <p>
                                    {v_registrosTotal} {v_registrosTotal === 1 ? "registro" : "registros"} ·
                                    páginas de hasta {v_metricas.limiteDetalle}
                                </p>
                            </div>
                        </header>
                        <div className={styles.tableRegion + " " + local.flush}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Aplicación</th>
                                        <th>Operación</th>
                                        <th>Referencia</th>
                                        <th className={local.num}>Cantidad</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {v_metricas.registros.map((item) => (
                                        <tr key={item.id}>
                                            <td className={local.nowrap}>
                                                {fn_obtenerFechaVisualizacion(item.fecha)}
                                            </td>
                                            <td>{item.aplicacionNombre || "Aplicación autorizada"}</td>
                                            <td>{fn_obtenerOperacionMetrica(item.operacion)}</td>
                                            <td>{item.recurso}</td>
                                            <td className={local.num}>{item.cantidad}</td>
                                        </tr>
                                    ))}
                                    {!v_metricas.registros.length && (
                                        <tr>
                                            <td colSpan={5} className={local.emptyCell}>
                                                No hay operaciones registradas para esta consulta.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {v_registrosTotal > v_metricas.limiteDetalle && (
                            <footer className={local.pager}>
                                <span>
                                    {v_desplazamiento + 1}–
                                    {Math.min(v_desplazamiento + v_metricas.limiteDetalle, v_registrosTotal)}{" "}
                                    de {v_registrosTotal}
                                </span>
                                <div>
                                    <Boton
                                        variant="outlined"
                                        state={v_desplazamiento ? "default" : "disabled"}
                                        onClick={() =>
                                            void fn_cargar(
                                                Math.max(0, v_desplazamiento - v_metricas.limiteDetalle),
                                                v_aplicado || undefined,
                                            )
                                        }
                                    >
                                        Anterior
                                    </Boton>
                                    <Boton
                                        variant="outlined"
                                        state={
                                            v_desplazamiento + v_metricas.limiteDetalle < v_registrosTotal
                                                ? "default"
                                                : "disabled"
                                        }
                                        onClick={() =>
                                            void fn_cargar(
                                                v_desplazamiento + v_metricas.limiteDetalle,
                                                v_aplicado || undefined,
                                            )
                                        }
                                    >
                                        Siguiente
                                    </Boton>
                                </div>
                            </footer>
                        )}
                    </section>
                </div>
            )}
        </section>
    );
}
