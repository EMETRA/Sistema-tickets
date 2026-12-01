"use client";
import { useQuery } from "@tanstack/react-query";
import { fn_obtenerClavePlataforma } from "@/compartido/plataforma/consulta";
import Link from "next/link";
import { useEffect, useEffectEvent } from "react";
import classNames from "classnames";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import {
    fn_obtenerPorcentajeUso,
    fn_obtenerDisponibilidad,
    type InstantaneaServidor,
} from "@/features/infraestructura/servicios/monitoreo";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import styles from "./FlotaServidores.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Servidor = { record: RegistroPlataforma; snapshot: InstantaneaServidor | null };
export type SaludServidor = "ok" | "warn" | "down";

export function fn_obtenerSaludServidor(snapshot: InstantaneaServidor | null): SaludServidor {
    if (!snapshot?.disponible) return "down";
    const v_detenido = snapshot.contenedores.filter((c) => c.estado !== "running").length;
    return snapshot.estado !== "ACTUAL" || v_detenido ? "warn" : "ok";
}
const ETIQUETA_SALUD: Record<SaludServidor, string> = { ok: "Operativo", warn: "Revisar", down: "Sin datos" };

/**
 * Flota de servidores: una tarjeta por servidor con su salud y consumo.
 * Con `onSelect` funciona como selector; sin él, cada tarjeta enlaza a Servidores.
 */
export function FlotaServidores({
    limit = 12,
    selected,
    onSelect,
    revision = 0,
    onLoaded,
}: {
    limit?: number;
    selected?: string;
    onSelect?: (id: string) => void;
    revision?: number;
    onLoaded?: (ids: string[]) => void;
}) {
    const v_flota = useQuery({
        queryKey: [...fn_obtenerClavePlataforma(`/flota?limit=${limit}`), revision],
        queryFn: async ({ signal }) => {
            const v_opciones = { signal };
            const v_r = await fn_consultarPlataforma<ResultadoPagina<RegistroPlataforma>>(
                `/records/servidores?limit=${limit}`,
                v_opciones,
            );
            return Promise.all(
                v_r.items.map(async (record) => ({
                    record,
                    snapshot: await fn_consultarPlataforma<InstantaneaServidor>(
                        "/monitor/" + record.id,
                        v_opciones,
                    ).catch(() => null),
                })),
            );
        },
    });
    const v_servidores: Servidor[] | null = v_flota.isPending ? null : (v_flota.data ?? []);
    // Avisa al padre qué servidores hay (p. ej. para elegir el primero en el monitor).
    const v_idsCargados = v_flota.data?.map((row) => row.record.id).join(",");
    const fn_notificarCargado = useEffectEvent((ids: string[]) => onLoaded?.(ids));
    useEffect(() => {
        if (v_idsCargados !== undefined) fn_notificarCargado(v_idsCargados ? v_idsCargados.split(",") : []);
    }, [v_idsCargados]);

    const v_conteos = (v_servidores || []).reduce(
        (acc, s) => ({
            ...acc,
            [fn_obtenerSaludServidor(s.snapshot)]: acc[fn_obtenerSaludServidor(s.snapshot)] + 1,
        }),
        { ok: 0, warn: 0, down: 0 } as Record<SaludServidor, number>,
    );
    return (
        <div className={styles.fleet}>
            {v_servidores && v_servidores.length > 0 && (
                <p className={styles.summary} role="status">
                    <span data-health="ok">{v_conteos.ok} operativos</span>
                    <span data-health="warn">{v_conteos.warn} por revisar</span>
                    <span data-health="down">{v_conteos.down} sin datos</span>
                </p>
            )}
            <div className={styles.grid}>
                {v_servidores === null && (
                    <Esqueleto variant="cards" rows={3} label="Consultando servidores…" />
                )}
                {v_servidores?.length === 0 && <p className={styles.muted}>No hay servidores registrados.</p>}
                {v_servidores?.map(({ record, snapshot }) => {
                    const v_m = snapshot?.metricas;
                    const v_detenido =
                        snapshot?.contenedores.filter((c) => c.estado !== "running").length || 0;
                    const v_salud = fn_obtenerSaludServidor(snapshot);
                    const v_metros: [string, number | null][] = v_m
                        ? [
                              ["CPU", v_m.cpuPorcentaje ?? null],
                              [
                                  "Memoria",
                                  fn_obtenerPorcentajeUso(v_m.memoriaUsadaBytes, v_m.memoriaTotalBytes),
                              ],
                              ["Disco", fn_obtenerPorcentajeUso(v_m.discoUsadoBytes, v_m.discoTotalBytes)],
                          ]
                        : [];
                    const v_cuerpo = (
                        <>
                            <span className={styles.head}>
                                <span className={styles.dot} aria-hidden="true" />
                                <strong>{record.nombre}</strong>
                                <small>{ETIQUETA_SALUD[v_salud]}</small>
                            </span>
                            {v_metros.map(([label, value]) => (
                                <span key={label} className={styles.meter}>
                                    <span>{label}</span>
                                    <span
                                        className={styles.track}
                                        data-level={
                                            (value ?? 0) > 85 ? "high" : (value ?? 0) > 65 ? "mid" : "low"
                                        }
                                    >
                                        <span style={{ width: `${Math.min(100, value ?? 0)}%` }} />
                                    </span>
                                    <span className={styles.pct}>
                                        {value === null ? "—" : Math.round(value) + "%"}
                                    </span>
                                </span>
                            ))}
                            {!v_metros.length && (
                                <span className={styles.noData}>Sin mediciones recientes</span>
                            )}
                            <span className={styles.foot}>
                                {snapshot?.contenedores.length ?? 0} contenedores
                                {v_detenido ? ` · ${v_detenido} detenido${v_detenido > 1 ? "s" : ""}` : ""}
                                {v_m?.uptimeSegundos
                                    ? ` · activo ${fn_obtenerDisponibilidad(v_m.uptimeSegundos)}`
                                    : ""}
                            </span>
                        </>
                    );
                    return onSelect ? (
                        <button
                            key={record.id}
                            type="button"
                            className={classNames(styles.card, { [styles.selected]: selected === record.id })}
                            data-health={v_salud}
                            aria-pressed={selected === record.id}
                            onClick={() => onSelect(record.id)}
                        >
                            {v_cuerpo}
                        </button>
                    ) : (
                        <Link
                            key={record.id}
                            href="/espacio/infraestructura"
                            className={styles.card}
                            data-health={v_salud}
                        >
                            {v_cuerpo}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
export default FlotaServidores;
