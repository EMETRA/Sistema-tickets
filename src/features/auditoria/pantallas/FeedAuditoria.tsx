"use client";
import { fn_obtenerEtiquetaEstado, fn_obtenerTonoEstado } from "@/compartido/utilidades/obtenerTonoEstado";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import styles from "./FeedAuditoria.module.scss";

export type EntradaAuditoria = {
    id: string;
    actor: string;
    tipo: string;
    registroId: string;
    accion: string;
    resultado: string;
    fecha: string;
    antes: unknown;
    despues: unknown;
    solicitudId: string;
    revisadoEn: string | null;
    confirmadoEn: string | null;
};

const VERBOS: Record<string, string> = {
    CREAR: "creó",
    EDITAR: "editó",
    ELIMINAR: "eliminó",
    ASIGNAR: "asignó",
    APROBAR: "aprobó",
    RECHAZAR: "rechazó",
    INICIAR: "inició",
    RESOLVER: "resolvió",
    CANCELAR: "canceló",
    POSICION: "reubicó",
    COPIAR: "copió",
    CONSULTAR: "consultó",
};
const fn_obtenerVerbo = (accion: string) =>
    VERBOS[accion] || fn_obtenerEtiquetaEstado(accion).toLocaleLowerCase("es-GT");
const fn_obtenerIniciales = (name: string) =>
    name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
const fn_obtenerHora = (iso: string) =>
    new Intl.DateTimeFormat("es-GT", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "America/Guatemala",
    }).format(new Date(iso));
function fn_obtenerTituloDia(day: string) {
    const v_etiqueta = new Intl.DateTimeFormat("es-GT", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "UTC",
    }).format(new Date(day + "T12:00:00Z"));
    if (day === fn_obtenerDiaGuatemala()) return "Hoy · " + v_etiqueta;
    if (day === fn_obtenerDiaGuatemala(new Date(Date.now() - 86400000))) return "Ayer · " + v_etiqueta;
    return v_etiqueta.charAt(0).toUpperCase() + v_etiqueta.slice(1);
}

/** La trazabilidad como historial por día; las excepciones resaltan solas. */
export function FeedAuditoria({ items }: { items: EntradaAuditoria[] }) {
    const v_dias = items.reduce<Record<string, EntradaAuditoria[]>>((acc, item) => {
        const v_dia = fn_obtenerDiaGuatemala(new Date(item.fecha));
        (acc[v_dia] ||= []).push(item);
        return acc;
    }, {});
    if (!items.length) return <p className={styles.empty}>No hay movimientos con estos filtros.</p>;
    return (
        <div className={styles.feed}>
            {Object.entries(v_dias).map(([day, entries]) => {
                const v_problemas = entries.filter(
                    (e) => fn_obtenerTonoEstado(e.resultado) === "danger",
                ).length;
                return (
                    <section key={day} className={styles.day} aria-label={fn_obtenerTituloDia(day)}>
                        <header>
                            <h3>{fn_obtenerTituloDia(day)}</h3>
                            <span>
                                {entries.length} {entries.length === 1 ? "movimiento" : "movimientos"}
                                {v_problemas > 0 && (
                                    <strong>
                                        {" "}
                                        · {v_problemas}{" "}
                                        {v_problemas === 1 ? "denegado o fallido" : "denegados o fallidos"}
                                    </strong>
                                )}
                            </span>
                        </header>
                        <ol>
                            {entries.map((e) => {
                                const v_tono = fn_obtenerTonoEstado(e.resultado);
                                return (
                                    <li key={e.id} data-tone={v_tono}>
                                        <span className={styles.time}>{fn_obtenerHora(e.fecha)}</span>
                                        <span className={styles.avatar} aria-hidden="true">
                                            {fn_obtenerIniciales(e.actor)}
                                        </span>
                                        <div className={styles.body}>
                                            <p className={styles.sentence}>
                                                <strong>{e.actor}</strong> {fn_obtenerVerbo(e.accion)}{" "}
                                                <span className={styles.resource}>{e.tipo}</span>{" "}
                                                <code>{e.registroId}</code>
                                            </p>
                                            <p className={styles.meta}>
                                                {e.revisadoEn && e.confirmadoEn
                                                    ? `Doble confirmación · ${fn_obtenerFechaVisualizacion(e.revisadoEn)} y ${fn_obtenerFechaVisualizacion(e.confirmadoEn)}`
                                                    : "Sin doble confirmación"}
                                            </p>
                                            <details className={common.inlineDetails}>
                                                <summary>Antes y después</summary>
                                                <div className={styles.diff}>
                                                    <pre className={common.log}>
                                                        {JSON.stringify(e.antes, null, 2)}
                                                    </pre>
                                                    <pre className={common.log}>
                                                        {JSON.stringify(e.despues, null, 2)}
                                                    </pre>
                                                </div>
                                                <small className={common.muted}>
                                                    Solicitud: {e.solicitudId}
                                                </small>
                                            </details>
                                        </div>
                                        <span className={common.chip} data-tone={v_tono}>
                                            {fn_obtenerEtiquetaEstado(e.resultado)}
                                        </span>
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                );
            })}
        </div>
    );
}
export default FeedAuditoria;
