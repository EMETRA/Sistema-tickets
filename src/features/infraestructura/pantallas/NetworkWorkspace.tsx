"use client";
import {
    fn_obtenerMensajeErrorConsulta,
    useConsultasPlataforma,
    useConsultaPlataforma,
} from "@/compartido/plataforma/query";
import Link from "next/link";
import {
    NavegacionEspacio,
    usePestanaEspacio,
    type PestanaEspacio,
} from "../../espacio/pantallas/WorkspaceNavigation";
import { DialogoEnlaceInventario } from "./InventoryLinkDialog";
import { useEffect, useRef, useState, useMemo } from "react";
import { Boton } from "@/components/atoms/Button";
import { DetalleRegistro } from "@/features/registros/componentes/ResourceWorkspace/RecordDetail";
import { EditorRegistro } from "@/features/registros/componentes/ResourceWorkspace/RecordEditor";
import { EspacioRecurso } from "@/features/registros/componentes/ResourceWorkspace/ResourceWorkspace";
import { usePlataforma } from "@/compartido/plataforma/context";
import { fn_obtenerComandoPlataforma } from "@/compartido/plataforma/client";
import type { RegistroPlataforma } from "@/compartido/plataforma/types";
import styles from "@/components/templates/PlatformPage/PlatformPage.module.scss";
import net from "@/features/infraestructura/componentes/NetworkPanel/NetworkPanel.module.scss";
import { InspectorDispositivo, ResumenRed } from "@/features/infraestructura/componentes/NetworkPanel";
import {
    ETIQUETA_CLASE,
    fn_obtenerGlifoClase,
    fn_obtenerEstiloBorde,
    fn_obtenerPuertosUsados,
} from "@/features/infraestructura/componentes/NetworkPanel/networkStyle";
import type { ResultadoPagina } from "@/compartido/plataforma/types";
import { Esqueleto } from "@/components/atoms/Skeleton";
type Grafo = {
    dispositivos: RegistroPlataforma[];
    conexiones: RegistroPlataforma[];
    instalacion: RegistroPlataforma;
};
export function EspacioRed() {
    const { data: v_datos } = usePlataforma(),
        [v_opcionSitio, fn_asignarOpcionSitio] = useState<unknown>(""),
        [v_vista, fn_asignarVista] = useState("logica"),
        [v_seleccionado, fn_asignarSeleccionado] = useState<RegistroPlataforma | null>(null),
        [v_editando, fn_asignarEditando] = useState<RegistroPlataforma | null | undefined>(),
        [v_enlace, fn_asignarEnlace] = useState<Record<string, unknown> | null>(null),
        [v_posiciones, fn_asignarPosiciones] = useState<Record<string, { x: number; y: number }>>({}),
        [v_errorAccion, fn_asignarErrorAccion] = useState(""),
        [v_estaOcupado, fn_asignarEstaOcupado] = useState(false),
        [v_revision, fn_asignarRevision] = useState(0),
        [v_idPlan, fn_asignarIdPlan] = useState("");
    const v_svg = useRef<SVGSVGElement>(null),
        v_arrastre = useRef<{ id: string; dx: number; dy: number } | null>(null),
        [v_ampliacion, fn_asignarAmpliacion] = useState(1);
    const [v_esSelector, fn_asignarEsSelector] = useState(false);
    // Ubicaciones como accesos directos, con su cantidad de dispositivos.
    const v_listasSitio = useConsultasPlataforma<ResultadoPagina<RegistroPlataforma>>(
        ["/records/instalaciones?limit=100", "/records/dispositivos?limit=100"],
        { revision: v_revision },
    );
    const v_sitios = useMemo(() => {
        const [v_lugares, v_dispositivos] = v_listasSitio.data.map((r) => r?.items ?? []);
        return v_lugares
            .map((p) => ({
                id: p.id,
                nombre: p.nombre,
                count: v_dispositivos.filter((d) => d.datos.instalacionId === p.id).length,
            }))
            .filter((p) => p.count > 0)
            .sort((a, b) => b.count - a.count);
    }, [v_listasSitio.data]);
    // Sin elección, se abre la ubicación con más dispositivos.
    const v_sitio = v_opcionSitio || v_sitios[0]?.id || "";
    const v_pestanas: PestanaEspacio[] = [];
    if (v_datos?.definitions.dispositivos?.actions.LEER)
        v_pestanas.push({
            id: "dispositivos",
            label: "Dispositivos",
            description:
                "Vincula un bien de Activos Fijos o registra un dispositivo; completa su ubicación y cantidad de puertos.",
        });
    if (v_datos?.definitions.conexiones?.actions.LEER)
        v_pestanas.push({
            id: "conexiones",
            label: "Conexiones",
            description: "Une dos dispositivos seleccionando un puerto de origen y uno de destino.",
        });
    if (
        v_datos?.definitions.dispositivos?.actions.LEER &&
        v_datos?.definitions.conexiones?.actions.LEER &&
        v_datos?.definitions.instalaciones?.actions.LEER
    )
        v_pestanas.push({
            id: "mapa",
            label: "Mapa de red",
            description:
                "Selecciona una ubicación para visualizar sus dispositivos y conexiones. El mapa utiliza los mismos registros de las otras pestañas.",
        });
    // El mapa es la vista principal de la red.
    const v_pestanasOrdenadas = [
        ...v_pestanas.filter((t) => t.id === "mapa"),
        ...v_pestanas.filter((t) => t.id !== "mapa"),
    ];
    const { current: v_actual, select: fn_seleccionar } = usePestanaEspacio(v_pestanasOrdenadas);
    // Grafo y planos disponibles de la ubicación elegida.
    const v_consultaGrafo = useConsultaPlataforma<Grafo>(v_sitio ? "/network/" + v_sitio : null, {
        revision: v_revision,
    });
    const v_grafo = v_consultaGrafo.data ?? null;
    const v_estaCargando = v_consultaGrafo.isFetching;
    const v_opcionesPlan =
        useConsultaPlataforma<{ id: string; nombre: string; mime: string }[]>(
            v_sitio ? "/records/instalaciones/" + v_sitio + "/files" : null,
            { revision: v_revision },
        ).data ?? [];
    // Plano de la ubicación (archivo adjunto), como imagen local.
    const v_consultaPlan = useConsultaPlataforma<Blob>(v_idPlan ? "/files/" + v_idPlan : null, {
        staleTime: Infinity,
    });
    const v_plan = useMemo(
        () => (v_consultaPlan.data ? URL.createObjectURL(v_consultaPlan.data) : ""),
        [v_consultaPlan.data],
    );
    useEffect(() => () => void (v_plan && URL.revokeObjectURL(v_plan)), [v_plan]);
    const v_error =
        v_errorAccion || fn_obtenerMensajeErrorConsulta(v_consultaGrafo.error || v_consultaPlan.error);
    const v_esFisico = v_vista === "fisica",
        fn_obtenerCoordenadas = (row: RegistroPlataforma) =>
            v_posiciones[row.id] || {
                x: Number(row.datos[v_esFisico ? "planoX" : "x"] ?? 120),
                y: Number(row.datos[v_esFisico ? "planoY" : "y"] ?? 100),
            };
    // En la topología, el encuadre se ajusta a los dispositivos.
    const v_cajaAjuste = (() => {
        // Se calcula con las posiciones guardadas: arrastrar no mueve el encuadre.
        const v_nodos = (v_grafo?.dispositivos || []).map((r) => ({
            x: Number(r.datos.x ?? 120),
            y: Number(r.datos.y ?? 100),
        }));
        if (!v_nodos.length) return "0 0 1200 700";
        const v_minX = Math.min(...v_nodos.map((n) => n.x)) - 40,
            v_minY = Math.min(...v_nodos.map((n) => n.y)) - 40,
            v_maxX = Math.max(...v_nodos.map((n) => n.x)) + 212,
            v_maxY = Math.max(...v_nodos.map((n) => n.y)) + 96;
        return `${v_minX} ${v_minY} ${Math.max(480, v_maxX - v_minX)} ${Math.max(320, v_maxY - v_minY)}`;
    })();
    function fn_obtenerPunto(e: React.PointerEvent<SVGSVGElement>) {
        const v_matriz = v_svg.current?.getScreenCTM()?.inverse();
        return v_matriz ? new DOMPoint(e.clientX, e.clientY).matrixTransform(v_matriz) : new DOMPoint(0, 0);
    }
    async function fn_guardar() {
        fn_asignarEstaOcupado(true);
        fn_asignarErrorAccion("");
        try {
            const v_ubicaciones = Object.entries(v_posiciones).map(([id, p]) => ({
                id,
                version: v_grafo!.dispositivos.find((d) => d.id === id)!.version,
                ...(v_esFisico ? { planoX: p.x, planoY: p.y } : p),
            }));
            await fn_obtenerComandoPlataforma(
                "/records/dispositivos/layout",
                "POST",
                { placements: v_ubicaciones },
                v_datos!.actor.admin,
                "Guardar ubicación de " + v_ubicaciones.length + " dispositivos",
            );
            fn_asignarPosiciones({});
            fn_asignarRevision((n) => n + 1);
        } catch (e) {
            fn_asignarErrorAccion(e instanceof Error ? e.message : "No se pudo guardar la topología.");
        } finally {
            fn_asignarEstaOcupado(false);
        }
    }
    const v_puedeEditar = v_datos!.definitions.dispositivos?.actions.EDITAR;
    return (
        <section className={`${styles.page} ${styles.workspace}`}>
            <div className={styles.toolbar}>
                <p className={styles.muted}>Las ubicaciones se comparten con Activos y mantenimiento.</p>
                {v_datos?.definitions.instalaciones?.actions.LEER && (
                    <Link className={styles.shortcut} href="/espacio/inventario?view=ubicaciones">
                        Administrar ubicaciones
                    </Link>
                )}
            </div>
            {
                <ResumenRed
                    revision={v_revision}
                    onSelect={(id) => v_pestanasOrdenadas.some((t) => t.id === id) && fn_seleccionar(id)}
                />
            }
            <NavegacionEspacio
                tabs={v_pestanasOrdenadas}
                current={v_actual}
                onSelect={fn_seleccionar}
                label="Red y cableado"
            />
            {v_esSelector && (
                <DialogoEnlaceInventario
                    onClose={() => fn_asignarEsSelector(false)}
                    onSaved={() => {
                        fn_asignarEsSelector(false);
                        fn_asignarRevision((v) => v + 1);
                    }}
                />
            )}
            {v_actual?.id === "dispositivos" ? (
                <EspacioRecurso
                    key={"devices-" + v_revision}
                    group="red"
                    initialType="dispositivos"
                    types={["dispositivos"]}
                    hideTabs
                    hideDescription
                    extraActions={
                        v_datos?.definitions.dispositivos?.actions.INSERTAR && (
                            <Boton variant="outlined" onClick={() => fn_asignarEsSelector(true)}>
                                Vincular bien de Activos Fijos
                            </Boton>
                        )
                    }
                />
            ) : v_actual?.id === "conexiones" ? (
                <EspacioRecurso
                    group="red"
                    initialType="conexiones"
                    types={["conexiones"]}
                    hideTabs
                    hideDescription
                />
            ) : v_actual?.id === "mapa" ? (
                <>
                    {
                        <div className={net.mapBar}>
                            <div className={net.sites} role="group" aria-label="Ubicaciones con dispositivos">
                                {v_sitios.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        aria-pressed={v_sitio === p.id}
                                        onClick={() => {
                                            if (Object.keys(v_posiciones).length) {
                                                fn_asignarErrorAccion(
                                                    "Guarda o descarta las posiciones antes de cambiar de ubicación.",
                                                );
                                                return;
                                            }
                                            fn_asignarSeleccionado(null);
                                            fn_asignarIdPlan("");
                                            fn_asignarOpcionSitio(p.id);
                                        }}
                                    >
                                        {p.nombre} <span>{p.count}</span>
                                    </button>
                                ))}
                                {!v_sitios.length && (
                                    <span className={styles.muted}>
                                        Ninguna ubicación tiene dispositivos todavía.
                                    </span>
                                )}
                            </div>
                            <div className={net.mapActions}>
                                <div className={net.segmented} role="group" aria-label="Vista de red">
                                    {[
                                        ["logica", "Topología"],
                                        ["fisica", "Sobre plano"],
                                    ].map(([id, label]) => (
                                        <button
                                            key={id}
                                            type="button"
                                            aria-pressed={v_vista === id}
                                            onClick={() => {
                                                if (Object.keys(v_posiciones).length) {
                                                    fn_asignarErrorAccion(
                                                        "Guarda o descarta las posiciones antes de cambiar de vista.",
                                                    );
                                                    return;
                                                }
                                                fn_asignarVista(id);
                                            }}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                                {Object.keys(v_posiciones).length > 0 ? (
                                    <>
                                        <Boton variant="outlined" onClick={() => fn_asignarPosiciones({})}>
                                            Descartar posiciones
                                        </Boton>
                                        <Boton
                                            onClick={() => void fn_guardar()}
                                            state={v_estaOcupado ? "loading" : "default"}
                                        >
                                            Guardar posiciones
                                        </Boton>
                                    </>
                                ) : (
                                    <>
                                        <Boton
                                            variant="outlined"
                                            onClick={() => fn_asignarRevision((n) => n + 1)}
                                        >
                                            Actualizar
                                        </Boton>
                                        {v_sitio && v_datos!.definitions.dispositivos?.actions.INSERTAR && (
                                            <Boton onClick={() => fn_asignarEditando(null)}>
                                                Agregar dispositivo
                                            </Boton>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    }

                    {v_error && (
                        <p role="alert" className={styles.error}>
                            {v_error}
                        </p>
                    )}
                    {v_estaCargando && <Esqueleto variant="table" rows={5} label="Cargando conexiones…" />}
                    {!v_sitio && (
                        <p className={styles.card}>
                            Selecciona una ubicación para ver sus dispositivos, puertos y conexiones. Si aún
                            no tiene dispositivos, regístralos en la pestaña Dispositivos.
                        </p>
                    )}
                    {v_grafo && (
                        <>
                            <div className={styles.toolbar} hidden>
                                <p className={styles.muted}>
                                    {v_grafo.dispositivos.length} dispositivos · {v_grafo.conexiones.length}{" "}
                                    conexiones.{" "}
                                    {v_puedeEditar
                                        ? "Arrastra un dispositivo o ajusta sus coordenadas con el teclado."
                                        : ""}
                                </p>
                                <div className={styles.actions}>
                                    {v_datos!.definitions.dispositivos?.actions.INSERTAR && (
                                        <Boton onClick={() => fn_asignarEditando(null)}>
                                            Agregar dispositivo
                                        </Boton>
                                    )}
                                    <Boton
                                        variant="outlined"
                                        onClick={() => fn_asignarRevision((n) => n + 1)}
                                    >
                                        Actualizar
                                    </Boton>
                                </div>
                            </div>
                            {v_esFisico && (
                                <label className={styles.field}>
                                    Plano de la instalación
                                    <select
                                        className={styles.control}
                                        value={v_idPlan}
                                        onChange={(e) => fn_asignarIdPlan(e.target.value)}
                                    >
                                        <option value="">Sin imagen de fondo</option>
                                        {v_opcionesPlan
                                            .filter((p) => p.mime.startsWith("image/"))
                                            .map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.nombre}
                                                </option>
                                            ))}
                                    </select>
                                    <small className={styles.muted}>
                                        Los planos se adjuntan en la ficha de la instalación. Posiciones en un
                                        lienzo de 1 200 × 700.
                                    </small>
                                </label>
                            )}
                            <div className={net.stage}>
                                <div className={net.canvasWrap}>
                                    {
                                        <>
                                            <div className={net.zoom} role="group" aria-label="Zoom del mapa">
                                                <button
                                                    type="button"
                                                    aria-label="Acercar"
                                                    onClick={() =>
                                                        fn_asignarAmpliacion((z) => Math.min(2, z + 0.25))
                                                    }
                                                >
                                                    +
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label="Alejar"
                                                    onClick={() =>
                                                        fn_asignarAmpliacion((z) => Math.max(0.75, z - 0.25))
                                                    }
                                                >
                                                    −
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label="Ajustar"
                                                    onClick={() => fn_asignarAmpliacion(1)}
                                                >
                                                    ⤢
                                                </button>
                                            </div>
                                            <p className={net.mapStatus}>
                                                {v_grafo.dispositivos.length} dispositivos ·{" "}
                                                {v_grafo.conexiones.length} enlaces
                                                {v_puedeEditar ? " · arrastra para reubicar" : ""}
                                            </p>
                                        </>
                                    }
                                    <div className={styles.actions} hidden>
                                        <Boton
                                            variant="outlined"
                                            onClick={() => fn_asignarAmpliacion((z) => Math.min(2, z + 0.25))}
                                        >
                                            Acercar
                                        </Boton>
                                        <Boton
                                            variant="outlined"
                                            onClick={() =>
                                                fn_asignarAmpliacion((z) => Math.max(0.75, z - 0.25))
                                            }
                                        >
                                            Alejar
                                        </Boton>
                                        <Boton variant="outlined" onClick={() => fn_asignarAmpliacion(1)}>
                                            Ajustar
                                        </Boton>
                                    </div>
                                    <div className={styles.canvas}>
                                        <svg
                                            ref={v_svg}
                                            viewBox={!v_esFisico ? v_cajaAjuste : "0 0 1200 700"}
                                            style={{ width: v_ampliacion * 100 + "%" }}
                                            role="group"
                                            aria-label={"Red de " + v_grafo.instalacion.nombre}
                                            onPointerMove={(e) => {
                                                if (!v_arrastre.current) return;
                                                const v_p = fn_obtenerPunto(e),
                                                    v_d = v_arrastre.current;
                                                fn_asignarPosiciones((old) => ({
                                                    ...old,
                                                    [v_d.id]: {
                                                        x: Math.round(
                                                            Math.max(0, Math.min(1100, v_p.x - v_d.dx)),
                                                        ),
                                                        y: Math.round(
                                                            Math.max(0, Math.min(640, v_p.y - v_d.dy)),
                                                        ),
                                                    },
                                                }));
                                            }}
                                            onPointerUp={() => {
                                                v_arrastre.current = null;
                                            }}
                                            onPointerCancel={() => {
                                                v_arrastre.current = null;
                                            }}
                                        >
                                            {v_esFisico && v_plan && (
                                                <image
                                                    href={v_plan}
                                                    width={1200}
                                                    height={700}
                                                    preserveAspectRatio="xMidYMid meet"
                                                />
                                            )}
                                            {v_grafo.conexiones.map((edge) => {
                                                const v_a = v_grafo.dispositivos.find(
                                                        (d) => d.id === edge.datos.origenId,
                                                    ),
                                                    v_b = v_grafo.dispositivos.find(
                                                        (d) => d.id === edge.datos.destinoId,
                                                    );
                                                if (!v_a || !v_b) return null;
                                                const v_p = fn_obtenerCoordenadas(v_a),
                                                    v_consulta = fn_obtenerCoordenadas(v_b);
                                                const v_st = fn_obtenerEstiloBorde(edge);
                                                const v_ax = v_p.x + 86,
                                                    v_ay = v_p.y + 28,
                                                    v_bx = v_consulta.x + 86,
                                                    v_criterio = v_consulta.y + 28;
                                                const v_mx = (v_ax + v_bx) / 2,
                                                    v_mi =
                                                        (v_ay + v_criterio) / 2 -
                                                        Math.min(40, Math.abs(v_ax - v_bx) / 8);
                                                const v_tieneFoco =
                                                    v_seleccionado &&
                                                    (v_seleccionado.id === v_a.id ||
                                                        v_seleccionado.id === v_b.id);
                                                return (
                                                    <g
                                                        key={edge.id}
                                                        opacity={v_seleccionado && !v_tieneFoco ? 0.35 : 1}
                                                    >
                                                        <path
                                                            d={`M${v_ax} ${v_ay} Q${v_mx} ${v_mi} ${v_bx} ${v_criterio}`}
                                                            fill="none"
                                                            stroke={v_st.color}
                                                            strokeWidth={v_tieneFoco ? 3.5 : 2.5}
                                                            strokeDasharray={v_st.dash}
                                                            strokeLinecap="round"
                                                        />
                                                        {v_tieneFoco && (
                                                            <g
                                                                transform={`translate(${v_mx} ${(v_mi + (v_ay + v_criterio) / 2) / 2})`}
                                                            >
                                                                <rect
                                                                    className={net.edgePill}
                                                                    x={-22}
                                                                    y={-10}
                                                                    width={44}
                                                                    height={20}
                                                                    rx={10}
                                                                    stroke={v_st.color}
                                                                />
                                                                <text
                                                                    className={net.edgeLabel}
                                                                    textAnchor="middle"
                                                                    y={4}
                                                                >
                                                                    {String(edge.datos.puertoOrigen)}↔
                                                                    {String(edge.datos.puertoDestino)}
                                                                </text>
                                                            </g>
                                                        )}
                                                    </g>
                                                );
                                            })}
                                            {v_grafo.dispositivos.map((row) => {
                                                const v_p = fn_obtenerCoordenadas(row);
                                                return (
                                                    <g
                                                        key={row.id}
                                                        transform={"translate(" + v_p.x + " " + v_p.y + ")"}
                                                        role="button"
                                                        tabIndex={0}
                                                        style={{
                                                            cursor: v_puedeEditar ? "grab" : "pointer",
                                                        }}
                                                        onClick={() => fn_asignarSeleccionado(row)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter" || e.key === " ") {
                                                                e.preventDefault();
                                                                fn_asignarSeleccionado(row);
                                                            }
                                                            if (
                                                                v_puedeEditar &&
                                                                [
                                                                    "ArrowLeft",
                                                                    "ArrowRight",
                                                                    "ArrowUp",
                                                                    "ArrowDown",
                                                                ].includes(e.key)
                                                            ) {
                                                                e.preventDefault();
                                                                fn_asignarPosiciones((old) => ({
                                                                    ...old,
                                                                    [row.id]: {
                                                                        x: Math.max(
                                                                            0,
                                                                            Math.min(
                                                                                1100,
                                                                                v_p.x +
                                                                                    (e.key === "ArrowRight"
                                                                                        ? 10
                                                                                        : e.key ===
                                                                                            "ArrowLeft"
                                                                                          ? -10
                                                                                          : 0),
                                                                            ),
                                                                        ),
                                                                        y: Math.max(
                                                                            0,
                                                                            Math.min(
                                                                                640,
                                                                                v_p.y +
                                                                                    (e.key === "ArrowDown"
                                                                                        ? 10
                                                                                        : e.key === "ArrowUp"
                                                                                          ? -10
                                                                                          : 0),
                                                                            ),
                                                                        ),
                                                                    },
                                                                }));
                                                            }
                                                        }}
                                                        onPointerDown={(e) => {
                                                            fn_asignarSeleccionado(row);
                                                            if (!v_puedeEditar || v_estaOcupado) return;
                                                            const v_pt = fn_obtenerPunto(
                                                                e as unknown as React.PointerEvent<SVGSVGElement>,
                                                            );
                                                            v_arrastre.current = {
                                                                id: row.id,
                                                                dx: v_pt.x - v_p.x,
                                                                dy: v_pt.y - v_p.y,
                                                            };
                                                            v_svg.current?.setPointerCapture(e.pointerId);
                                                        }}
                                                    >
                                                        {/* Nombre accesible: el texto visible; el tipo de equipo como descripción. */}
                                                        <desc>
                                                            {String(row.datos.clase || row.datos.tipo || "")}
                                                        </desc>
                                                        {(() => {
                                                            const v_clase = String(
                                                                row.datos.clase || "EQUIPO",
                                                            );
                                                            const v_total = Number(row.datos.puertos) || 0;
                                                            const v_usado = fn_obtenerPuertosUsados(
                                                                row,
                                                                v_grafo.conexiones,
                                                            );
                                                            return (
                                                                <g
                                                                    className={net.node}
                                                                    data-class={v_clase}
                                                                    data-selected={
                                                                        v_seleccionado?.id === row.id
                                                                    }
                                                                >
                                                                    <rect
                                                                        className={net.card}
                                                                        width={172}
                                                                        height={56}
                                                                        rx={12}
                                                                    />
                                                                    <rect
                                                                        className={net.tintBox}
                                                                        x={8}
                                                                        y={8}
                                                                        width={34}
                                                                        height={34}
                                                                        rx={9}
                                                                    />
                                                                    <path
                                                                        className={net.tintPath}
                                                                        transform="translate(15 15)"
                                                                        d={fn_obtenerGlifoClase(v_clase)}
                                                                        fill="none"
                                                                        strokeWidth={1.6}
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                    />
                                                                    <text
                                                                        className={net.nodeName}
                                                                        x={50}
                                                                        y={22}
                                                                    >
                                                                        {row.nombre.length > 20
                                                                            ? row.nombre.slice(0, 19) + "…"
                                                                            : row.nombre}
                                                                    </text>
                                                                    <text
                                                                        className={net.nodeSub}
                                                                        x={50}
                                                                        y={37}
                                                                    >
                                                                        {ETIQUETA_CLASE[v_clase] || v_clase} ·{" "}
                                                                        {v_usado}/{v_total}
                                                                    </text>
                                                                    <rect
                                                                        className={net.usageTrack}
                                                                        x={50}
                                                                        y={44}
                                                                        width={112}
                                                                        height={4}
                                                                        rx={2}
                                                                    />
                                                                    <rect
                                                                        className={net.usage}
                                                                        x={50}
                                                                        y={44}
                                                                        width={
                                                                            v_total
                                                                                ? Math.max(
                                                                                      2,
                                                                                      (v_usado / v_total) *
                                                                                          112,
                                                                                  )
                                                                                : 0
                                                                        }
                                                                        height={4}
                                                                        rx={2}
                                                                    />
                                                                    <title>{`${row.nombre} · ${ETIQUETA_CLASE[v_clase] || v_clase} · ${v_usado} de ${v_total} puertos en uso`}</title>
                                                                </g>
                                                            );
                                                        })()}
                                                    </g>
                                                );
                                            })}
                                        </svg>
                                    </div>
                                </div>
                                {
                                    <InspectorDispositivo
                                        device={v_seleccionado}
                                        graph={v_grafo}
                                        canEdit={!!v_puedeEditar}
                                        canLink={!!v_datos!.definitions.conexiones?.actions.INSERTAR}
                                        onPort={(port, edge) =>
                                            edge
                                                ? fn_asignarEnlace({ existing: edge })
                                                : v_seleccionado &&
                                                  fn_asignarEnlace({
                                                      origenId: v_seleccionado.id,
                                                      puertoOrigen: port,
                                                  })
                                        }
                                        onOpen={() =>
                                            v_seleccionado && fn_asignarEnlace({ device: v_seleccionado })
                                        }
                                        onEdit={() => v_seleccionado && fn_asignarEditando(v_seleccionado)}
                                    />
                                }
                            </div>
                        </>
                    )}
                </>
            ) : (
                <p className={styles.card}>No tienes registros de red disponibles.</p>
            )}
            {v_editando !== undefined && (
                <EditorRegistro
                    type="dispositivos"
                    record={v_editando || undefined}
                    initial={{ instalacionId: v_sitio }}
                    onClose={() => fn_asignarEditando(undefined)}
                    onSaved={() => {
                        fn_asignarEditando(undefined);
                        fn_asignarRevision((n) => n + 1);
                    }}
                />
            )}
            {v_enlace && (v_enlace.existing || v_enlace.device) ? (
                <DetalleRegistro
                    type={v_enlace.existing ? "conexiones" : "dispositivos"}
                    record={(v_enlace.existing || v_enlace.device) as RegistroPlataforma}
                    onClose={() => fn_asignarEnlace(null)}
                    onEdit={(row) => {
                        fn_asignarEnlace(null);
                        if (row.datos.origenId) fn_asignarEnlace({ edit: row });
                        else fn_asignarEditando(row);
                    }}
                    onChanged={() => fn_asignarRevision((n) => n + 1)}
                />
            ) : v_enlace ? (
                <EditorRegistro
                    type="conexiones"
                    record={v_enlace.edit as RegistroPlataforma | undefined}
                    initial={v_enlace}
                    onClose={() => fn_asignarEnlace(null)}
                    onSaved={() => {
                        fn_asignarEnlace(null);
                        fn_asignarRevision((n) => n + 1);
                    }}
                />
            ) : null}
        </section>
    );
}
