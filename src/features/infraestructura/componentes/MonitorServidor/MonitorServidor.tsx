"use client";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useId, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { IconoEspacio } from "@/components/atoms/IconoEspacio/IconoEspacio";
import { CampoPlataforma } from "@/components/molecules/CampoPlataforma/CampoPlataforma";
import {
    fn_obtenerEtiquetaEjecucion,
    fn_obtenerGib,
    fn_obtenerEtiquetaSalud,
    fn_registrarMensaje,
    fn_coincideContenedor,
    fn_necesitaAtencion,
    fn_obtenerDisponibilidad,
    fn_obtenerPorcentajeUso,
    type FiltroContenedor,
    type InstantaneaServidor,
} from "@/features/infraestructura/servicios/monitoreo";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import styles from "./MonitorServidor.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

function Metrica({
    label,
    value,
    detail,
    percent,
}: {
    label: string;
    value: string;
    detail: string;
    percent?: number | null;
}) {
    return (
        <article className={styles.metric}>
            <p>{label}</p>
            <strong>{value}</strong>
            <span>{detail}</span>
            {percent !== undefined && percent !== null && (
                <meter aria-label={label} min={0} max={100} value={percent}>
                    {percent.toFixed(1)} %
                </meter>
            )}
        </article>
    );
}
export function MonitorServidor({
    active,
    canReadLogs,
    initialServer = "",
    hidePicker = false,
}: {
    active: boolean;
    canReadLogs: boolean;
    /** Servidor elegido desde fuera (p. ej. la vista de flota). */
    initialServer?: string;
    /** Oculta el selector cuando la elección se hace en otra parte. */
    hidePicker?: boolean;
}) {
    const [v_servidor, fn_asignarServidor] = useState(initialServer);
    const [v_conRegistros, fn_asignarConRegistros] = useState(false);
    const [v_seleccionado, fn_asignarSeleccionado] = useState("");
    const [v_consulta, fn_asignarConsulta] = useState("");
    const [v_filtro, fn_asignarFiltro] = useState<FiltroContenedor>("todos");
    const v_idBusqueda = useId(),
        v_idRegistro = useId();
    const v_conRegistrosSolicitud = v_conRegistros && canReadLogs;
    // Mediciones del servidor; se actualizan cada minuto mientras la pestaña está visible.
    const v_monitor = useConsultaPlataforma<InstantaneaServidor>(
        v_servidor && active ? "/monitor/" + v_servidor + (v_conRegistrosSolicitud ? "?logs=1" : "") : null,
        {
            // Al pedir o quitar registros se conserva la medición del mismo servidor; al cambiar de
            // servidor no se muestra la del anterior.
            placeholderData: (previous, previousQuery) =>
                String(previousQuery?.queryKey[1] ?? "").split("?")[0] === "/monitor/" + v_servidor
                    ? previous
                    : undefined,
            refetchInterval: 60_000,
        },
    );
    const v_instantanea = v_monitor.data ?? null;
    // Los registros (logs) están cargados solo si la respuesta mostrada es la que los pidió.
    const v_estaRegistrosCargados =
        v_conRegistrosSolicitud && !!v_monitor.data && !v_monitor.isPlaceholderData;
    const v_error = fn_obtenerMensajeErrorConsulta(v_monitor.error);
    const v_estaCargando = v_monitor.isFetching;

    const v_contenedores = v_instantanea?.contenedores || [];
    const v_visible = v_contenedores.filter((c) => fn_coincideContenedor(c, v_consulta, v_filtro));
    const v_ejecutando = v_contenedores.filter((c) => c.estado === "running").length;
    const v_atencion = v_contenedores.filter(fn_necesitaAtencion).length;
    const v_detenido = v_contenedores.filter((c) =>
        ["exited", "paused", "created"].includes(c.estado),
    ).length;
    const v_metricas = v_instantanea?.metricas;
    const v_memoria = fn_obtenerPorcentajeUso(v_metricas?.memoriaUsadaBytes, v_metricas?.memoriaTotalBytes);
    const v_disco = fn_obtenerPorcentajeUso(v_metricas?.discoUsadoBytes, v_metricas?.discoTotalBytes);
    const v_actual = v_contenedores.find((c) => c.nombre === v_seleccionado);
    const v_estaVencido = v_instantanea?.estado === "DESACTUALIZADO";
    const fn_mostrarRegistros = (name: string) => {
        fn_asignarSeleccionado(name);
        fn_asignarConRegistros(true);
    };
    return (
        <div className={styles.monitor}>
            <section className={styles.overview} aria-label="Servidor y observación">
                <div className={styles.serverPicker} hidden={hidePicker}>
                    <CampoPlataforma
                        field={{
                            key: "servidorId",
                            label: "Servidor",
                            type: "ref",
                            resource: "servidores",
                        }}
                        value={v_servidor}
                        onChange={(value) => {
                            fn_asignarServidor(String(value));
                            fn_asignarSeleccionado("");
                            fn_asignarConRegistros(false);
                            fn_asignarConsulta("");
                            fn_asignarFiltro("todos");
                        }}
                    />
                </div>
                <div className={styles.observation}>
                    <span className={styles.eyebrow}>ESTADO OBSERVADO</span>
                    <div className={styles.stateLine}>
                        <span
                            className={styles.dot}
                            data-tone={
                                !v_instantanea?.disponible ? "neutral" : v_estaVencido ? "warning" : "success"
                            }
                        />
                        <strong>
                            {!v_servidor
                                ? "Elige un servidor"
                                : !v_instantanea
                                  ? "Consultando servidor"
                                  : !v_instantanea.disponible
                                    ? "Sin mediciones"
                                    : v_estaVencido
                                      ? "Mediciones desactualizadas"
                                      : "Observador conectado"}
                        </strong>
                    </div>
                    <p>
                        {v_instantanea?.observadoEn
                            ? "Última observación: " + fn_obtenerFechaVisualizacion(v_instantanea.observadoEn)
                            : "Las mediciones aparecerán al recibir una observación del servidor."}
                    </p>
                    <span>Actualización cada minuto · Solo lectura</span>
                </div>
                <Boton
                    variant="outlined"
                    state={!v_servidor || v_estaCargando ? "disabled" : "default"}
                    onClick={() => void v_monitor.refetch()}
                >
                    {v_estaCargando ? "Consultando…" : "Actualizar mediciones"}
                </Boton>
            </section>
            {v_error && (
                <div role="alert" className={common.error}>
                    {v_error}{" "}
                    {v_instantanea && "Se conserva la última observación; no confirma el estado actual."}
                </div>
            )}
            {v_estaCargando && <Esqueleto variant="block" label="Consultando observaciones…" />}
            {v_estaVencido && (
                <p role="status" className={styles.notice}>
                    El observador lleva más tiempo del permitido sin reportar. Estas mediciones no confirman
                    el estado actual del servidor.
                </p>
            )}
            {!v_servidor && (
                <section className={styles.empty}>
                    <IconoEspacio name="layer-group-solid" size={36} />
                    <h2>Tu infraestructura, en un solo lugar</h2>
                    <p>Selecciona un servidor para revisar sus recursos, contenedores y logs autorizados.</p>
                </section>
            )}
            {v_instantanea && !v_instantanea.disponible && (
                <section className={styles.empty}>
                    <h2>Esperando la primera observación</h2>
                    <p>
                        El servidor está registrado. Comprueba que su observador esté instalado y programado
                        para enviar mediciones.
                    </p>
                </section>
            )}
            {v_metricas && (
                <section className={styles.metrics} aria-label="Recursos del servidor">
                    <Metrica
                        label="CPU"
                        value={
                            v_metricas.cpuPorcentaje === undefined
                                ? "No informado"
                                : v_metricas.cpuPorcentaje.toFixed(1) + " %"
                        }
                        detail="Uso del procesador"
                        percent={v_metricas.cpuPorcentaje}
                    />
                    <Metrica
                        label="Memoria"
                        value={v_memoria === null ? "No informado" : v_memoria.toFixed(1) + " %"}
                        detail={
                            v_memoria === null
                                ? "Sin medición de memoria"
                                : `${fn_obtenerGib(v_metricas.memoriaUsadaBytes)} de ${fn_obtenerGib(v_metricas.memoriaTotalBytes)} GiB`
                        }
                        percent={v_memoria}
                    />
                    <Metrica
                        label="Disco"
                        value={v_disco === null ? "No informado" : v_disco.toFixed(1) + " %"}
                        detail={
                            v_disco === null
                                ? "Sin medición de disco"
                                : `${fn_obtenerGib(v_metricas.discoUsadoBytes)} de ${fn_obtenerGib(v_metricas.discoTotalBytes)} GiB`
                        }
                        percent={v_disco}
                    />
                    <Metrica
                        label="Tiempo activo"
                        value={fn_obtenerDisponibilidad(v_metricas.uptimeSegundos)}
                        detail="Desde el último inicio del servidor"
                    />
                </section>
            )}
            {v_instantanea?.disponible && (
                <section className={styles.panel} aria-label="Contenedores observados">
                    <header className={styles.panelHeader}>
                        <div>
                            <h2>
                                Contenedores <span className={styles.count}>{v_contenedores.length}</span>
                            </h2>
                            <p>Ejecución y salud se muestran por separado.</p>
                        </div>
                        <div className={styles.search}>
                            <label htmlFor={v_idBusqueda}>Buscar contenedor</label>
                            <input
                                id={v_idBusqueda}
                                type="search"
                                value={v_consulta}
                                onChange={(event) => fn_asignarConsulta(event.target.value)}
                                placeholder="Nombre, imagen o versión"
                            />
                        </div>
                    </header>
                    <div className={styles.filters} aria-label="Filtrar contenedores">
                        {(
                            [
                                ["todos", "Todos", v_contenedores.length],
                                ["running", "En ejecución", v_ejecutando],
                                ["atencion", "Requieren atención", v_atencion],
                                ["detenidos", "Detenidos o en pausa", v_detenido],
                            ] as const
                        ).map(([key, label, total]) => (
                            <button
                                key={key}
                                aria-pressed={v_filtro === key}
                                onClick={() => fn_asignarFiltro(key)}
                            >
                                {label} <span>{total}</span>
                            </button>
                        ))}
                    </div>
                    <div className={styles.tableRegion}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Contenedor</th>
                                    <th>Ejecución</th>
                                    <th>Comprobación de salud</th>
                                    <th>Imagen / versión</th>
                                    {canReadLogs && (
                                        <th>
                                            <span className={styles.srOnly}>Acciones</span>
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {v_visible.map((c) => (
                                    <tr key={c.nombre}>
                                        <td>
                                            <strong>{c.nombre}</strong>
                                        </td>
                                        <td>
                                            <span
                                                className={styles.badge}
                                                data-tone={
                                                    ["dead", "restarting"].includes(c.estado)
                                                        ? "danger"
                                                        : c.estado === "running"
                                                          ? "success"
                                                          : "neutral"
                                                }
                                            >
                                                {fn_obtenerEtiquetaEjecucion(c.estado)}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={styles.health}
                                                data-tone={
                                                    c.salud === "unhealthy"
                                                        ? "danger"
                                                        : c.salud === "healthy"
                                                          ? "success"
                                                          : "neutral"
                                                }
                                            >
                                                <span className={styles.dot} />
                                                {fn_obtenerEtiquetaSalud(c.salud)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={styles.image}>
                                                {c.imagen || "Sin imagen informada"}
                                            </span>
                                            {c.version && (
                                                <small title={c.version}>{c.version.slice(0, 12)}</small>
                                            )}
                                        </td>
                                        {canReadLogs && (
                                            <td>
                                                <button
                                                    className={styles.textButton}
                                                    onClick={() => fn_mostrarRegistros(c.nombre)}
                                                    aria-label={"Ver logs de " + c.nombre}
                                                >
                                                    Ver logs
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {!v_visible.length && (
                        <p className={styles.emptyTable}>
                            {v_contenedores.length
                                ? "No hay contenedores que coincidan con la búsqueda y el filtro."
                                : "El observador no informó contenedores."}
                        </p>
                    )}
                    <footer className={styles.tableFooter}>
                        {v_visible.length} de {v_contenedores.length} contenedores · Sin comprobación
                        significa que no se informó un healthcheck.
                    </footer>
                </section>
            )}
            {v_instantanea?.disponible && canReadLogs && (
                <section className={styles.panel} aria-label="Logs del contenedor">
                    <header className={styles.panelHeader}>
                        <div>
                            <h2>Logs del contenedor</h2>
                            <p>Últimos cinco minutos · Hasta 100 líneas por contenedor · Extracto saneado</p>
                        </div>
                        <label className={styles.toggle}>
                            <input
                                type="checkbox"
                                checked={v_conRegistros}
                                onChange={(event) => fn_asignarConRegistros(event.target.checked)}
                            />
                            Consultar logs autorizados
                        </label>
                    </header>
                    {!v_conRegistros ? (
                        <p className={styles.logHint}>
                            Activa la consulta o utiliza «Ver logs» en un contenedor. La lectura debe estar
                            habilitada en el observador del servidor.
                        </p>
                    ) : (
                        <div className={styles.logBody}>
                            <div className={styles.logToolbar}>
                                <label htmlFor={v_idRegistro}>Contenedor</label>
                                <select
                                    id={v_idRegistro}
                                    value={v_seleccionado}
                                    onChange={(event) => fn_asignarSeleccionado(event.target.value)}
                                >
                                    <option value="">Seleccionar contenedor…</option>
                                    {v_contenedores.map((c) => (
                                        <option key={c.nombre} value={c.nombre}>
                                            {c.nombre}
                                        </option>
                                    ))}
                                </select>
                                <span>
                                    {v_instantanea.observadoEn &&
                                        "Observación: " +
                                            fn_obtenerFechaVisualizacion(v_instantanea.observadoEn)}
                                </span>
                            </div>
                            {!v_estaRegistrosCargados ? (
                                <p role="status" className={styles.logHint}>
                                    Solicitando extractos autorizados…
                                </p>
                            ) : !v_seleccionado ? (
                                <p className={styles.logHint}>
                                    Selecciona el contenedor que deseas consultar.
                                </p>
                            ) : fn_registrarMensaje(v_actual) ? (
                                <p role="status" className={styles.logHint}>
                                    {fn_registrarMensaje(v_actual)}
                                </p>
                            ) : (
                                <pre
                                    className={styles.log}
                                    aria-label={"Logs de " + v_seleccionado}
                                    tabIndex={0}
                                >
                                    {v_actual?.logs}
                                </pre>
                            )}
                        </div>
                    )}
                    <footer className={styles.tableFooter}>
                        Los extractos corresponden a la última observación recibida. No son una consola en
                        tiempo real.
                    </footer>
                </section>
            )}
        </div>
    );
}
