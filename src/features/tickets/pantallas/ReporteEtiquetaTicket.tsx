"use client";
import { useCallback, useEffect, useRef, useState, useEffectEvent } from "react";
import Link from "next/link";
import { Boton } from "@/components/atoms/Boton";
import { FiltroPeriodo, fn_formatearPeriodo } from "@/components/molecules/FiltroPeriodo";
import mx from "../../metricas/pantallas/EspacioMetricas.module.scss";
import { fn_consultarPlataforma, ErrorPlataforma } from "@/compartido/plataforma/cliente";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import {
    fn_obtenerCsvReporteTicket,
    fn_obtenerConsultaReporteTicket,
    type ReporteEtiquetaTicket,
    type SeleccionReporteTicket,
} from "@/features/tickets/servicios/reportesTicket";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import local from "./ReporteEtiquetaTicket.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

export function ReporteEtiquetaTicket() {
    const [v_seleccion, fn_asignarSeleccion] = useState<SeleccionReporteTicket>({
        from: fn_obtenerDiaGuatemala(new Date(Date.now() - 30 * 86400000)),
        to: fn_obtenerDiaGuatemala(),
        tecnicoId: "",
        etiqueta: "",
    });
    const [v_aplicado, fn_asignarAplicado] = useState<SeleccionReporteTicket | null>(null),
        [v_resultado, fn_asignarResultado] = useState<ReporteEtiquetaTicket | null>(null),
        [v_estaCargando, fn_asignarEstaCargando] = useState(false),
        [v_error, fn_asignarError] = useState(""),
        [v_referencia, fn_asignarReferencia] = useState<string>(),
        [v_paginaGrupo, fn_asignarPaginaGrupo] = useState(0);
    const v_solicitud = useRef<AbortController | null>(null);
    const v_actual = useRef(v_seleccion);
    async function fn_cargar(offset = 0, filters = v_seleccion) {
        let v_ruta: string;
        try {
            v_ruta = fn_obtenerConsultaReporteTicket(filters, offset);
        } catch (failure) {
            fn_asignarError(failure instanceof Error ? failure.message : "Revisa los filtros.");
            return;
        }
        v_solicitud.current?.abort();
        const v_controlador = new AbortController();
        v_solicitud.current = v_controlador;
        fn_asignarEstaCargando(true);
        fn_asignarError("");
        fn_asignarReferencia(undefined);
        try {
            const v_reporte = await fn_consultarPlataforma<ReporteEtiquetaTicket>(v_ruta, {
                signal: AbortSignal.any([v_controlador.signal, AbortSignal.timeout(45000)]),
            });
            if (
                !v_reporte.resumen ||
                !Array.isArray(v_reporte.grupos) ||
                !Array.isArray(v_reporte.items) ||
                !v_reporte.opciones ||
                !Array.isArray(v_reporte.opciones.tecnicos) ||
                !Array.isArray(v_reporte.opciones.etiquetas) ||
                v_reporte.criterio !== "RESUELTOS_POR_FECHA_CIERRE"
            )
                throw Error("No se pudo interpretar el reporte de tickets.");
            if (v_controlador.signal.aborted) return;
            fn_asignarResultado(v_reporte);
            fn_asignarAplicado({ ...filters });
            if (offset === 0) fn_asignarPaginaGrupo(0);
        } catch (failure) {
            if (!v_controlador.signal.aborted) {
                fn_asignarError(
                    failure instanceof Error ? failure.message : "No se pudo consultar el reporte.",
                );
                fn_asignarReferencia(failure instanceof ErrorPlataforma ? failure.reference : undefined);
            }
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
    function fn_exportarCsv() {
        if (!v_resultado || !v_aplicado || !v_resultado.grupos.length) return;
        const v_url = URL.createObjectURL(
            new Blob([fn_obtenerCsvReporteTicket(v_resultado, v_aplicado)], {
                type: "text/csv;charset=utf-8",
            }),
        );
        const v_enlace = document.createElement("a");
        v_enlace.href = v_url;
        v_enlace.download = `tickets-por-etiqueta-${v_aplicado.from}-${v_aplicado.to}.csv`;
        v_enlace.click();
        setTimeout(() => URL.revokeObjectURL(v_url), 10000);
    }
    const fn_aplicar = useCallback((patch: Partial<SeleccionReporteTicket>) => {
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
    return (
        <div className={local.report}>
            <div>
                <h2 className={local.title}>Tickets resueltos por técnico y etiqueta</h2>
                <p className={styles.muted}>
                    Cuenta los tickets resueltos por su fecha de cierre, con la clasificación guardada en ese
                    momento.
                </p>
            </div>
            <div className={mx.filters} role="search" aria-label="Filtros del reporte">
                <FiltroPeriodo from={v_seleccion.from} to={v_seleccion.to} onChange={fn_aplicarPeriodo} />
                <label className={mx.scope}>
                    <span>Técnico</span>
                    <select
                        aria-label="Técnico"
                        value={v_seleccion.tecnicoId}
                        onChange={(event) => fn_aplicar({ tecnicoId: event.target.value })}
                    >
                        <option value="">Todos los técnicos</option>
                        {v_seleccion.tecnicoId &&
                            !v_resultado?.opciones.tecnicos.some(
                                (item) => String(item.id) === v_seleccion.tecnicoId,
                            ) && (
                                <option value={v_seleccion.tecnicoId}>
                                    Técnico #{v_seleccion.tecnicoId}
                                </option>
                            )}
                        {v_resultado?.opciones.tecnicos.map((item) => (
                            <option key={item.id} value={String(item.id)}>
                                {item.nombre}
                            </option>
                        ))}
                    </select>
                </label>
                <label className={mx.scope}>
                    <span>Etiqueta</span>
                    <select
                        aria-label="Etiqueta"
                        value={v_seleccion.etiqueta}
                        onChange={(event) => fn_aplicar({ etiqueta: event.target.value })}
                    >
                        <option value="">Todas las etiquetas</option>
                        {v_resultado?.opciones.etiquetas.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.nombre}
                            </option>
                        ))}
                    </select>
                </label>
                <Boton
                    variant="outlined"
                    className={mx.refresh}
                    state={v_estaCargando ? "loading" : "default"}
                    onClick={() => void fn_cargar(0, v_aplicado || v_seleccion)}
                >
                    Actualizar
                </Boton>
            </div>
            {v_estaCargando && <Esqueleto variant="table" rows={6} label="Consultando tickets resueltos…" />}
            {v_error && (
                <div role="alert" className={styles.error}>
                    <p>
                        {v_error}
                        {v_resultado ? " Se conservan los resultados de la última consulta." : ""}
                    </p>
                    {v_referencia && <p>Referencia: {v_referencia}</p>}
                </div>
            )}
            {v_resultado && v_aplicado && (
                <>
                    <p className={mx.caption} hidden={v_estaCargando}>
                        Resultados del {fn_formatearPeriodo(v_aplicado.from, v_aplicado.to)}
                        {v_aplicado.tecnicoId
                            ? ` · ${v_resultado.opciones.tecnicos.find((item) => String(item.id) === v_aplicado.tecnicoId)?.nombre || "Técnico seleccionado"}`
                            : " · Todos los técnicos"}
                        {v_aplicado.etiqueta
                            ? ` · ${v_resultado.opciones.etiquetas.find((item) => item.id === v_aplicado.etiqueta)?.nombre || "Etiqueta seleccionada"}`
                            : ""}{" "}
                        · Hora de Guatemala.
                    </p>
                    <section className={mx.panel} aria-label="Resumen del reporte">
                        <dl className={mx.kpis + " " + local.kpis3}>
                            <div className={mx.kpiMain}>
                                <dt>Tickets resueltos únicos</dt>
                                <dd>{v_resultado.resumen.tickets}</dd>
                            </div>
                            <div>
                                <dt>Técnicos identificados</dt>
                                <dd>{v_resultado.resumen.tecnicos}</dd>
                            </div>
                            <div>
                                <dt>Sin clasificación histórica</dt>
                                <dd>{v_resultado.resumen.sinClasificacionHistorica}</dd>
                            </div>
                        </dl>
                    </section>
                    <section className={mx.panel}>
                        <div className={styles.toolbar}>
                            <div>
                                <h3>Resumen por técnico y etiqueta</h3>
                                <p className={styles.muted}>
                                    Un ticket con varias etiquetas cuenta en cada una. El total general cuenta
                                    tickets únicos.
                                </p>
                            </div>
                            <Boton
                                variant="outlined"
                                state={v_estaCargando || !v_resultado.grupos.length ? "disabled" : "default"}
                                onClick={fn_exportarCsv}
                            >
                                Descargar resumen CSV
                            </Boton>
                        </div>
                        {v_resultado.resumen.sinClasificacionHistorica > 0 && (
                            <p className={styles.muted}>
                                Los cierres anteriores sin clasificación guardada se identifican como «Sin
                                clasificación histórica».
                            </p>
                        )}
                        {!v_resultado.grupos.length ? (
                            <p className={local.empty}>
                                No hay tickets resueltos para los filtros aplicados.
                            </p>
                        ) : (
                            <>
                                <div className={styles.tableRegion}>
                                    <table className={styles.table}>
                                        <caption className={local.srOnly}>
                                            Tickets resueltos agrupados por técnico y etiqueta
                                        </caption>
                                        <thead>
                                            <tr>
                                                <th scope="col">Técnico</th>
                                                <th scope="col">Etiqueta</th>
                                                <th scope="col">Tickets resueltos</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {v_resultado.grupos
                                                .slice(v_paginaGrupo * 50, (v_paginaGrupo + 1) * 50)
                                                .map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{item.tecnico}</td>
                                                        <td>{item.etiqueta}</td>
                                                        <td>{item.tickets}</td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>
                                {v_resultado.grupos.length > 50 && (
                                    <nav aria-label="Páginas del resumen" className={styles.toolbar}>
                                        <span>
                                            {v_resultado.grupos.length} combinaciones · Página{" "}
                                            {v_paginaGrupo + 1}
                                        </span>
                                        <div className={styles.actions}>
                                            <Boton
                                                variant="outlined"
                                                state={v_paginaGrupo === 0 ? "disabled" : "default"}
                                                onClick={() => fn_asignarPaginaGrupo((value) => value - 1)}
                                            >
                                                Resumen anterior
                                            </Boton>
                                            <Boton
                                                variant="outlined"
                                                state={
                                                    (v_paginaGrupo + 1) * 50 >= v_resultado.grupos.length
                                                        ? "disabled"
                                                        : "default"
                                                }
                                                onClick={() => fn_asignarPaginaGrupo((value) => value + 1)}
                                            >
                                                Resumen siguiente
                                            </Boton>
                                        </div>
                                    </nav>
                                )}
                            </>
                        )}
                    </section>
                    <section className={mx.panel}>
                        <h3>Tickets que forman el reporte</h3>
                        {!v_resultado.items.length ? (
                            <p className={local.empty}>No hay tickets en esta página.</p>
                        ) : (
                            <div className={styles.tableRegion}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th scope="col">Ticket</th>
                                            <th scope="col">Técnico</th>
                                            <th scope="col">Etiquetas al cierre</th>
                                            <th scope="col">Resuelto</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {v_resultado.items.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <Link
                                                        href={`/mis-tickets/${item.id}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Abrir ficha en otra pestaña"
                                                    >
                                                        {item.codigo?.trim() &&
                                                        !/^(null|undefined)$/i.test(item.codigo.trim())
                                                            ? item.codigo
                                                            : "#" + item.id}{" "}
                                                        · {item.titulo}
                                                    </Link>
                                                </td>
                                                <td>{item.tecnico}</td>
                                                <td>{item.etiquetas}</td>
                                                <td>{fn_obtenerFechaVisualizacion(item.resueltoEn)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <nav aria-label="Páginas de tickets del reporte" className={styles.toolbar}>
                            <p className={styles.muted}>
                                {v_resultado.total} tickets · Hasta {v_resultado.limit} por página
                            </p>
                            <div className={styles.actions}>
                                <Boton
                                    variant="outlined"
                                    state={
                                        v_estaCargando || v_resultado.offset === 0 ? "disabled" : "default"
                                    }
                                    onClick={() =>
                                        void fn_cargar(
                                            Math.max(0, v_resultado.offset - v_resultado.limit),
                                            v_aplicado,
                                        )
                                    }
                                >
                                    Tickets anteriores
                                </Boton>
                                <Boton
                                    variant="outlined"
                                    state={
                                        v_estaCargando ||
                                        v_resultado.offset + v_resultado.limit >= v_resultado.total
                                            ? "disabled"
                                            : "default"
                                    }
                                    onClick={() =>
                                        void fn_cargar(v_resultado.offset + v_resultado.limit, v_aplicado)
                                    }
                                >
                                    Tickets siguientes
                                </Boton>
                            </div>
                        </nav>
                    </section>
                </>
            )}
        </div>
    );
}
