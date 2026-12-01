"use client";
import { Boton } from "@/components/atoms/Button";
import type { RegistroPlataforma } from "@/compartido/plataforma/types";
import { fn_obtenerDiasDesdeHoy, fn_obtenerDiasRelativos } from "../AssetsPanel/assetDates";
import {
    ETIQUETA_CLASE,
    MEDIANO,
    fn_obtenerGlifoClase,
    fn_obtenerEstiloBorde,
    fn_obtenerPuertosUsados,
} from "./networkStyle";
import styles from "./NetworkPanel.module.scss";

type Grafo = { dispositivos: RegistroPlataforma[]; conexiones: RegistroPlataforma[] };

/** Ficha lateral del dispositivo con ocupación, puertos y enlaces legibles. */
export function InspectorDispositivo({
    device,
    graph,
    canEdit,
    canLink,
    onPort,
    onOpen,
    onEdit,
}: {
    device: RegistroPlataforma | null;
    graph: Grafo;
    canEdit: boolean;
    canLink: boolean;
    onPort: (port: number, edge?: RegistroPlataforma) => void;
    onOpen: () => void;
    onEdit: () => void;
}) {
    if (!device)
        return (
            <aside className={styles.inspector}>
                <p className={styles.hint}>
                    Selecciona un dispositivo en el mapa para ver sus puertos, enlaces y última revisión.
                </p>
                <ul className={styles.legend} aria-label="Leyenda de enlaces">
                    {Object.values(MEDIANO).map((m) => (
                        <li key={m.label}>
                            <svg width="28" height="8" aria-hidden="true">
                                <line
                                    x1="0"
                                    y1="4"
                                    x2="28"
                                    y2="4"
                                    stroke={m.color}
                                    strokeWidth="3"
                                    strokeDasharray={m.dash}
                                    strokeLinecap="round"
                                />
                            </svg>
                            {m.label}
                        </li>
                    ))}
                    <li>
                        <svg width="28" height="8" aria-hidden="true">
                            <line
                                x1="0"
                                y1="4"
                                x2="28"
                                y2="4"
                                stroke="#a3aab8"
                                strokeWidth="3"
                                strokeDasharray="6 5"
                            />
                        </svg>
                        Inactivo
                    </li>
                </ul>
            </aside>
        );
    const v_clase = String(device.datos.clase || "EQUIPO");
    const v_total = Math.min(192, Number(device.datos.puertos) || 0);
    const v_usado = fn_obtenerPuertosUsados(device, graph.conexiones);
    const v_porcentaje = v_total ? Math.round((v_usado / v_total) * 100) : 0;
    const v_enlaces = graph.conexiones
        .filter((e) => e.datos.origenId === device.id || e.datos.destinoId === device.id)
        .map((e) => {
            const v_esMio = e.datos.origenId === device.id;
            const v_otro = graph.dispositivos.find(
                (d) => d.id === (v_esMio ? e.datos.destinoId : e.datos.origenId),
            );
            return {
                e,
                port: Number(v_esMio ? e.datos.puertoOrigen : e.datos.puertoDestino),
                otherPort: Number(v_esMio ? e.datos.puertoDestino : e.datos.puertoOrigen),
                other: v_otro,
            };
        })
        .sort((a, b) => a.port - b.port);
    const v_revision = fn_obtenerDiasDesdeHoy(device.datos.ultimaRevision);
    return (
        <aside className={styles.inspector} aria-label={"Dispositivo " + device.nombre}>
            <header className={styles.inspectorHead}>
                <span className={styles.glyph} data-class={v_clase} aria-hidden="true">
                    <svg viewBox="0 0 20 20" width="20" height="20">
                        <path
                            d={fn_obtenerGlifoClase(v_clase)}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </span>
                <div>
                    <h3>{device.nombre}</h3>
                    <p>
                        {ETIQUETA_CLASE[v_clase] || v_clase} · Inventario{" "}
                        {String(device.datos.numeroInventario || "—")}
                        {device.datos.direccion ? ` · ${String(device.datos.direccion)}` : ""}
                    </p>
                </div>
            </header>
            <dl className={styles.facts}>
                <div>
                    <dt>Puertos en uso</dt>
                    <dd>
                        {v_usado} de {v_total}
                    </dd>
                </div>
                <div data-stale={v_revision === null || v_revision < -180 || undefined}>
                    <dt>Última revisión</dt>
                    <dd>{v_revision === null ? "Sin registro" : fn_obtenerDiasRelativos(v_revision)}</dd>
                </div>
            </dl>
            <div className={styles.meter} aria-hidden="true">
                <span
                    style={{ width: v_porcentaje + "%" }}
                    data-level={v_porcentaje > 85 ? "high" : v_porcentaje > 65 ? "mid" : "low"}
                />
            </div>
            {v_total > 0 && (
                <>
                    <h4 className={styles.subhead}>
                        Puertos <small>Toca uno libre para crear un enlace</small>
                    </h4>
                    <div className={styles.ports}>
                        {Array.from({ length: v_total }, (_, i) => {
                            const v_puerto = i + 1;
                            const v_enlace = v_enlaces.find((l) => l.port === v_puerto);
                            return (
                                <button
                                    key={v_puerto}
                                    type="button"
                                    data-state={
                                        v_enlace
                                            ? v_enlace.e.estado === "INACTIVO"
                                                ? "inactive"
                                                : "used"
                                            : "free"
                                    }
                                    style={
                                        v_enlace
                                            ? ({
                                                  "--medium": fn_obtenerEstiloBorde(v_enlace.e).color,
                                              } as React.CSSProperties)
                                            : undefined
                                    }
                                    title={
                                        v_enlace
                                            ? `Puerto ${v_puerto} → ${v_enlace.other?.nombre || "otra ubicación"} · puerto ${v_enlace.otherPort}`
                                            : `Puerto ${v_puerto} libre`
                                    }
                                    disabled={!v_enlace && !canLink}
                                    onClick={() => onPort(v_puerto, v_enlace?.e)}
                                >
                                    {v_puerto}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
            <h4 className={styles.subhead}>Enlaces ({v_enlaces.length})</h4>
            <ul className={styles.links}>
                {v_enlaces.map(({ e, port, other, otherPort }) => {
                    const v_st = fn_obtenerEstiloBorde(e);
                    return (
                        <li key={e.id}>
                            <button type="button" onClick={() => onPort(port, e)}>
                                <span className={styles.portBadge}>{port}</span>
                                <svg width="22" height="8" aria-hidden="true">
                                    <line
                                        x1="0"
                                        y1="4"
                                        x2="22"
                                        y2="4"
                                        stroke={v_st.color}
                                        strokeWidth="3"
                                        strokeDasharray={v_st.dash}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <span className={styles.linkText}>
                                    {other?.nombre || "Otra ubicación"}
                                    <small>
                                        puerto {otherPort} · {MEDIANO[String(e.datos.medio)]?.label || "Otro"}
                                        {e.estado === "INACTIVO" ? " · inactivo" : ""}
                                    </small>
                                </span>
                            </button>
                        </li>
                    );
                })}
                {!v_enlaces.length && <li className={styles.hint}>Sin enlaces registrados.</li>}
            </ul>
            <div className={styles.inspectorActions}>
                <Boton variant="outlined" onClick={onOpen}>
                    Ver ficha
                </Boton>
                {canEdit && <Boton onClick={onEdit}>Editar</Boton>}
            </div>
        </aside>
    );
}
export default InspectorDispositivo;
