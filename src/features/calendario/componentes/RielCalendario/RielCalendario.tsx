"use client";
import { fn_obtenerEnlaceReunion, fn_obtenerLugarReunion } from "@/features/calendario/servicios/reunion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useConsultasPlataforma } from "@/compartido/plataforma/consulta";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import {
    fn_obtenerActividadesParaDia,
    fn_obtenerAlcanceActividad,
    fn_obtenerHoraActividad,
    fn_obtenerFechaCalendario,
    fn_obtenerCeldasMes,
    fn_desplazarDiaCalendario,
} from "@/features/calendario/servicios/calendario";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import styles from "./RielCalendario.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Alcance = "EQUIPO" | "EMPRESA" | "PRIVADA";
type EventoOperaciones = {
    id: string;
    day: string;
    time?: string;
    kind: "revision" | "despliegue";
    title: string;
    detail: string;
    tone: string;
    href: string;
};

const fn_obtenerTope = (text: string) => text.charAt(0).toLocaleUpperCase("es-GT") + text.slice(1);
const TONO_DESPLIEGUE: Record<string, string> = {
    CORRECTO: "success",
    FALLIDO: "danger",
    REVERTIDO: "warning",
};
const ENTORNO: Record<string, string> = { PRODUCCION: "Producción", QA: "QA", DESARROLLO: "Desarrollo" };

/**
 * Columna lateral del calendario con minicalendario, agenda de hoy,
 * filtros con conteo y la operación de Informática del periodo.
 */
export function RielCalendario({
    anchor,
    today,
    from,
    to,
    records,
    scopes,
    scopeLabels,
    onToggleScope,
    onPick,
    onSelect,
}: {
    anchor: string;
    today: string;
    from: string;
    to: string;
    records: RegistroPlataforma[];
    scopes: Alcance[];
    scopeLabels: Record<Alcance, string>;
    onToggleScope: (scope: Alcance) => void;
    onPick: (day: string) => void;
    onSelect: (record: RegistroPlataforma) => void;
}) {
    const { data: v_datos } = usePlataforma();
    // Mes del minicalendario: sigue al periodo visible salvo que la persona lo cambie.
    const [v_elegido, fn_asignarElegido] = useState({ anchor, month: anchor });
    const v_mes = v_elegido.anchor === anchor ? v_elegido.month : anchor;
    const fn_asignarMes = (value: string) => fn_asignarElegido({ anchor, month: value });
    const [v_ahora, fn_asignarAhora] = useState(() => Date.now());
    const v_mostrarOperaciones = !!(
        v_datos?.definitions.intervenciones?.actions.LEER || v_datos?.definitions.despliegues?.actions.LEER
    );

    useEffect(() => {
        const v_temporizador = setInterval(() => fn_asignarAhora(Date.now()), 60000);
        return () => clearInterval(v_temporizador);
    }, []);

    // Operación del periodo: revisiones de activos programadas y despliegues.
    const v_listasOperaciones = useConsultasPlataforma<ResultadoPagina<RegistroPlataforma>>(
        ["intervenciones", "despliegues", "activos", "aplicaciones"].map((t) => `/records/${t}?limit=100`),
        { enabled: v_mostrarOperaciones },
    );
    const v_operaciones = useMemo<EventoOperaciones[] | null>(() => {
        if (!v_mostrarOperaciones || v_listasOperaciones.pending) return null;
        const [v_trabajo, v_despliegues, v_activos, v_apps] = v_listasOperaciones.data.map(
            (r) => r?.items ?? [],
        );
        const v_primero = fn_obtenerDiaGuatemala(new Date(from)),
            v_ultimo = fn_obtenerDiaGuatemala(new Date(Date.parse(to) - 1));

        const fn_obtenerNombre = (rows: RegistroPlataforma[], id: unknown) =>
            rows.find((r) => r.id === id)?.nombre;
        const fn_estaEnRango = (day: string) => day >= v_primero && day <= v_ultimo;
        const v_revisiones: EventoOperaciones[] = v_trabajo
            .filter(
                (w) =>
                    /^\d{4}-\d{2}-\d{2}$/.test(String(w.datos.proximaRevision || "")) &&
                    fn_estaEnRango(String(w.datos.proximaRevision)),
            )
            .map((w) => ({
                id: "r" + w.id,
                day: String(w.datos.proximaRevision),
                kind: "revision" as const,
                title: "Revisión: " + (fn_obtenerNombre(v_activos, w.datos.activoId) || w.nombre),
                detail: w.nombre,
                tone: String(w.datos.proximaRevision) < today ? "danger" : "warning",
                href: "/espacio/inventario?view=mantenimientos",
            }));
        const v_versiones: EventoOperaciones[] = v_despliegues
            .filter(
                (d) =>
                    d.datos.fecha && fn_estaEnRango(fn_obtenerDiaGuatemala(new Date(String(d.datos.fecha)))),
            )
            .map((d) => ({
                id: "d" + d.id,
                day: fn_obtenerDiaGuatemala(new Date(String(d.datos.fecha))),
                time: fn_obtenerHoraActividad(d.datos.fecha),
                kind: "despliegue" as const,
                title: `${fn_obtenerNombre(v_apps, d.datos.aplicacionId) || "Sistema"} ${String(d.datos.revision || "")}`,
                detail: `${ENTORNO[String(d.datos.entorno)] || d.datos.entorno} · ${String(d.datos.resultado || "").toLowerCase()}`,
                tone: TONO_DESPLIEGUE[String(d.datos.resultado)] || "neutral",
                href: "/espacio/sistemas",
            }));
        const v_eventos = [...v_revisiones, ...v_versiones].sort(
            (a, b) => a.day.localeCompare(b.day) || (a.time || "").localeCompare(b.time || ""),
        );
        return v_eventos;
    }, [v_mostrarOperaciones, v_listasOperaciones.pending, v_listasOperaciones.data, from, to, today]);

    const v_deHoy = fn_obtenerActividadesParaDia(records, today)
        .map((s) => s.record)
        .filter((r) => scopes.includes(fn_obtenerAlcanceActividad(r) as Alcance))
        .sort((a, b) => String(a.datos.inicio).localeCompare(String(b.datos.inicio)));
    const v_siguiente = v_deHoy.find((r) => Date.parse(String(r.datos.fin)) > v_ahora);
    const v_minutos = v_siguiente
        ? Math.round((Date.parse(String(v_siguiente.datos.inicio)) - v_ahora) / 60000)
        : null;
    const v_conteos = (["EQUIPO", "EMPRESA", "PRIVADA"] as Alcance[]).map((scope) => ({
        scope,
        count: records.filter((r) => fn_obtenerAlcanceActividad(r) === scope).length,
    }));
    const v_diasOcupados = new Set(
        records.flatMap((r) => {
            const v_inicio = fn_obtenerDiaGuatemala(new Date(String(r.datos.inicio)));
            return [v_inicio];
        }),
    );
    const v_celdas = fn_obtenerCeldasMes(v_mes);
    const v_inicioMes = v_mes.slice(0, 8) + "01";

    return (
        <aside className={styles.rail} aria-label="Resumen del calendario">
            <section className={styles.block} aria-label="Minicalendario">
                <div className={styles.miniHead}>
                    <button
                        type="button"
                        aria-label="Mes anterior"
                        onClick={() => fn_asignarMes(fn_desplazarDiaCalendario(v_inicioMes, -1))}
                    >
                        ‹
                    </button>
                    <strong>
                        {fn_obtenerTope(
                            fn_obtenerFechaCalendario(v_inicioMes, { month: "long", year: "numeric" }),
                        )}
                    </strong>
                    <button
                        type="button"
                        aria-label="Mes siguiente"
                        onClick={() =>
                            fn_asignarMes(fn_desplazarDiaCalendario(v_inicioMes, 32).slice(0, 8) + "01")
                        }
                    >
                        ›
                    </button>
                </div>
                <div className={styles.mini}>
                    {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                        <span key={i} className={styles.dow}>
                            {d}
                        </span>
                    ))}
                    {v_celdas.map((day, i) =>
                        day ? (
                            <button
                                key={day}
                                type="button"
                                aria-label={fn_obtenerFechaCalendario(day, {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long",
                                })}
                                aria-current={day === today ? "date" : undefined}
                                data-selected={day === anchor || undefined}
                                data-busy={v_diasOcupados.has(day) || undefined}
                                onClick={() => onPick(day)}
                            >
                                {Number(day.slice(-2))}
                            </button>
                        ) : (
                            <span key={"e" + i} />
                        ),
                    )}
                </div>
            </section>

            <section className={styles.block} aria-labelledby="rail-hoy">
                <h3 id="rail-hoy">
                    Hoy{" "}
                    <small>
                        {fn_obtenerTope(
                            fn_obtenerFechaCalendario(today, {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                            }),
                        )}
                    </small>
                </h3>
                {v_siguiente && v_minutos !== null && (
                    <div className={styles.next}>
                        <p>
                            {v_minutos <= 0
                                ? "En curso"
                                : v_minutos < 60
                                  ? `En ${v_minutos} min`
                                  : `A las ${fn_obtenerHoraActividad(v_siguiente.datos.inicio)}`}{" "}
                            · <strong>{v_siguiente.nombre}</strong>
                        </p>
                        {fn_obtenerEnlaceReunion(v_siguiente.datos.lugar) && (
                            <a
                                className={styles.joinNext}
                                href={fn_obtenerEnlaceReunion(v_siguiente.datos.lugar)!}
                                target="_blank"
                                rel="noreferrer noopener"
                            >
                                <GlifoVideo /> {v_minutos <= 10 ? "Unirse ahora" : "Unirse a la reunión"}
                            </a>
                        )}
                    </div>
                )}
                <ul className={styles.today}>
                    {v_deHoy.map((r) => {
                        const v_enlace = fn_obtenerEnlaceReunion(r.datos.lugar),
                            v_esPasado = Date.parse(String(r.datos.fin)) < v_ahora,
                            v_sala = v_enlace
                                ? fn_obtenerLugarReunion(r.datos.lugar)
                                : String(r.datos.lugar || "");
                        return (
                            <li key={r.id} className={v_enlace && !v_esPasado ? styles.withJoin : undefined}>
                                <button
                                    type="button"
                                    data-scope={fn_obtenerAlcanceActividad(r)}
                                    data-past={v_esPasado || undefined}
                                    onClick={() => onSelect(r)}
                                >
                                    <span className={styles.time}>
                                        {fn_obtenerHoraActividad(r.datos.inicio)}
                                    </span>
                                    <span className={styles.what}>
                                        {r.nombre}
                                        {(v_enlace || v_sala) && (
                                            <small>
                                                {v_enlace && (
                                                    <>
                                                        <GlifoVideo /> Virtual{v_sala ? " · " : ""}
                                                    </>
                                                )}
                                                {v_sala}
                                            </small>
                                        )}
                                    </span>
                                </button>
                                {v_enlace && !v_esPasado && (
                                    <a
                                        className={styles.join}
                                        href={v_enlace}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        aria-label={"Unirse a " + r.nombre}
                                    >
                                        Unirse
                                    </a>
                                )}
                            </li>
                        );
                    })}
                    {!v_deHoy.length && <li className={styles.none}>Sin actividades para hoy.</li>}
                </ul>
            </section>

            <section className={styles.block} aria-labelledby="rail-filtros">
                <h3 id="rail-filtros">Mostrar</h3>
                <div className={styles.scopes} role="group" aria-label="Filtrar actividades por visibilidad">
                    {v_conteos.map(({ scope, count }) => (
                        <button
                            key={scope}
                            type="button"
                            data-scope={scope}
                            aria-pressed={scopes.includes(scope)}
                            onClick={() => onToggleScope(scope)}
                        >
                            <span className={styles.check} aria-hidden="true" />
                            {scopeLabels[scope]}
                            <em>{count}</em>
                        </button>
                    ))}
                </div>
            </section>

            {v_mostrarOperaciones && (
                <section className={styles.block} aria-labelledby="rail-ops">
                    <h3 id="rail-ops">
                        Operación de Informática <small>en este periodo</small>
                    </h3>
                    <ul className={styles.ops}>
                        {v_operaciones === null && (
                            <li aria-hidden="false">
                                <Esqueleto variant="lines" rows={2} label="Cargando operaciones de hoy…" />
                            </li>
                        )}
                        {v_operaciones?.map((e) => (
                            <li key={e.id} data-tone={e.tone}>
                                <Link href={e.href}>
                                    <span className={styles.opsDay}>
                                        {fn_obtenerFechaCalendario(e.day, {
                                            weekday: "short",
                                            day: "numeric",
                                        })}
                                        {e.time && <small>{e.time}</small>}
                                    </span>
                                    <span className={styles.what}>
                                        <span className={styles.kind}>
                                            {e.kind === "revision" ? "Revisión de activo" : "Despliegue"}
                                        </span>
                                        {e.title}
                                        <small>{e.detail}</small>
                                    </span>
                                </Link>
                            </li>
                        ))}
                        {v_operaciones?.length === 0 && (
                            <li className={styles.none}>Sin revisiones ni despliegues en este periodo.</li>
                        )}
                    </ul>
                </section>
            )}
        </aside>
    );
}
export default RielCalendario;

function GlifoVideo() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ verticalAlign: "-2px" }}
        >
            <rect x="3" y="6" width="13" height="12" rx="2.5" />
            <path d="m16 10.5 5-3v9l-5-3" />
        </svg>
    );
}
