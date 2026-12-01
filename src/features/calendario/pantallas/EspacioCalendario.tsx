"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { CalendarioSemanal } from "@/features/calendario/componentes/CalendarioSemanal/CalendarioSemanal";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import { fn_consultarPlataforma } from "@/compartido/plataforma/cliente";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerDiaGuatemala } from "@/compartido/plataforma/fechas";
import {
    fn_obtenerActividadesParaDia,
    fn_obtenerAlcanceActividad,
    fn_obtenerHoraActividad,
    fn_obtenerFechaCalendario,
    fn_obtenerPeriodoCalendario,
    fn_obtenerCeldasMes,
    fn_moverCalendario,
    fn_desplazarDiaCalendario,
    fn_esActividadValida,
    fn_obtenerDiasSemana,
    type VistaCalendario,
} from "@/features/calendario/servicios/calendario";
import { EditorRegistro } from "@/features/registros/componentes/EspacioRecurso/EditorRegistro";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import { DetalleRegistro } from "@/features/registros/componentes/EspacioRecurso/DetalleRegistro";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import calendar from "./EspacioCalendario.module.scss";
import { RielCalendario } from "@/features/calendario/componentes/RielCalendario";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Alcance = "EQUIPO" | "EMPRESA" | "PRIVADA";
const NOMBRES_ALCANCE = {
    EQUIPO: "De tu equipo",
    EMPRESA: "General de la empresa",
    PRIVADA: "Privada",
};
export function EspacioCalendario() {
    const { data: v_datos } = usePlataforma();
    const v_definicion = v_datos!.definitions.actividades;
    const v_hoy = fn_obtenerDiaGuatemala();
    const [v_ancla, fn_asignarAncla] = useState(v_hoy);
    const [v_vista, fn_asignarVista] = useState<VistaCalendario>("week");
    const [v_incluyeFinesSemana, fn_asignarIncluyeFinesSemana] = useState(
        new Date(v_hoy + "T12:00:00Z").getUTCDay() % 6 === 0,
    );
    const [v_alcances, fn_asignarAlcances] = useState<Alcance[]>(["EQUIPO", "EMPRESA", "PRIVADA"]);
    const [v_registros, fn_asignarRegistros] = useState<RegistroPlataforma[]>([]),
        [v_total, fn_asignarTotal] = useState<number | null>(null);
    const [v_error, fn_asignarError] = useState(""),
        [v_estaCargando, fn_asignarEstaCargando] = useState(true),
        [v_revision, fn_asignarRevision] = useState(0);
    const [v_seleccionado, fn_asignarSeleccionado] = useState<RegistroPlataforma | null>(null),
        [v_edicion, fn_asignarEdicion] = useState<RegistroPlataforma | null | undefined>();
    const [v_inicial, fn_asignarInicial] = useState<Record<string, unknown>>({});
    const v_generacion = useRef(0),
        v_controlador = useRef<AbortController | null>(null);
    const v_periodo = fn_obtenerPeriodoCalendario(v_ancla, v_vista);
    const { from: v_desde, to: v_hasta } = v_periodo;
    const fn_cargar = useCallback(
        async (offset: number, signal: AbortSignal, version: number) => {
            fn_asignarEstaCargando(true);
            fn_asignarError("");
            if (!offset) {
                fn_asignarRegistros([]);
                fn_asignarTotal(null);
            }
            try {
                const v_resultado = await fn_consultarPlataforma<ResultadoPagina<RegistroPlataforma>>(
                    "/records/actividades?limit=100&offset=" +
                        offset +
                        "&desde=" +
                        encodeURIComponent(v_desde) +
                        "&hasta=" +
                        encodeURIComponent(v_hasta),
                    { signal },
                );
                if (signal.aborted || v_generacion.current !== version) return;
                fn_asignarRegistros((old) => (offset ? [...old, ...v_resultado.items] : v_resultado.items));
                fn_asignarTotal(v_resultado.total);
            } catch (e) {
                if (!signal.aborted && v_generacion.current === version)
                    fn_asignarError(e instanceof Error ? e.message : "No se pudo cargar el calendario.");
            } finally {
                if (!signal.aborted && v_generacion.current === version) fn_asignarEstaCargando(false);
            }
        },
        [v_desde, v_hasta],
    );
    useEffect(() => {
        const v_c = new AbortController(),
            v_version = ++v_generacion.current;
        v_controlador.current = v_c;
        void fn_cargar(0, v_c.signal, v_version);
        return () => v_c.abort();
    }, [fn_cargar, v_revision]);
    function fn_crear(date = v_ancla, hour = 9) {
        const v_inicio = Date.parse(date + `T${String(hour).padStart(2, "0")}:00:00-06:00`);
        fn_asignarInicial({
            inicio: new Date(v_inicio).toISOString(),
            fin: new Date(v_inicio + 3600000).toISOString(),
        });
        fn_asignarEdicion(null);
    }
    const v_dias = fn_obtenerDiasSemana(v_ancla).slice(
        0,
        v_incluyeFinesSemana || v_vista === "agenda" ? 7 : 5,
    );
    const v_visible = v_registros.filter(
        (row) => fn_esActividadValida(row) && v_alcances.includes(fn_obtenerAlcanceActividad(row)),
    );
    const v_conteoFinSemana = v_visible.filter((row) =>
        fn_obtenerDiasSemana(v_ancla)
            .slice(5)
            .some((date) => fn_obtenerActividadesParaDia([row], date).length),
    ).length;
    const v_etiquetaFin =
        v_vista === "month" ? fn_desplazarDiaCalendario(v_periodo.until, -1) : v_dias[v_dias.length - 1];
    const v_etiquetaRango =
        v_vista === "month"
            ? fn_obtenerFechaCalendario(v_ancla, { month: "long", year: "numeric" })
            : new Intl.DateTimeFormat("es-GT", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "America/Guatemala",
              }).formatRange(
                  new Date(v_periodo.first + "T12:00:00-06:00"),
                  new Date(v_etiquetaFin + "T12:00:00-06:00"),
              );
    const v_ordenado = [...v_visible].sort(
        (a, b) => Date.parse(String(a.datos.inicio)) - Date.parse(String(b.datos.inicio)),
    );
    const v_puedeCrear = !!v_definicion?.actions.INSERTAR;
    return (
        <section className={calendar.page}>
            <div className={calendar.intro}>
                <p>
                    {""}
                    <span>{"Hora de Guatemala"}</span>
                </p>
                <div className={styles.actions}>
                    <Boton
                        variant="outlined"
                        className={calendar.compact}
                        onClick={() => fn_asignarRevision((n) => n + 1)}
                    >
                        Actualizar
                    </Boton>
                    {v_puedeCrear && (
                        <Boton className={calendar.compact} onClick={() => fn_crear()}>
                            <span aria-hidden="true">＋ </span>Crear actividad
                        </Boton>
                    )}
                </div>
            </div>
            <div className={calendar.toolbar}>
                <div
                    className={calendar.filters}
                    role="group"
                    aria-label="Filtrar actividades por visibilidad"
                    hidden
                >
                    {(["EQUIPO", "EMPRESA", "PRIVADA"] as Alcance[]).map((scope) => (
                        <button
                            key={scope}
                            data-scope={scope}
                            aria-pressed={v_alcances.includes(scope)}
                            onClick={() =>
                                fn_asignarAlcances((old) =>
                                    old.includes(scope) ? old.filter((s) => s !== scope) : [...old, scope],
                                )
                            }
                        >
                            <span aria-hidden="true" />
                            {scope === "EQUIPO"
                                ? v_datos!.actor.admin
                                    ? "Equipos"
                                    : v_datos!.memberships.length > 1
                                      ? "Mis equipos"
                                      : "Mi equipo"
                                : scope === "EMPRESA"
                                  ? "General de la empresa"
                                  : "Privadas"}
                        </button>
                    ))}
                </div>
                <div className={calendar.navigation}>
                    <Boton
                        variant="outlined"
                        className={calendar.compact}
                        onClick={() => {
                            fn_asignarAncla(v_hoy);
                            if (new Date(v_hoy + "T12:00:00Z").getUTCDay() % 6 === 0)
                                fn_asignarIncluyeFinesSemana(true);
                        }}
                    >
                        Hoy
                    </Boton>
                    <div className={calendar.views} role="group" aria-label="Vista del calendario">
                        {(
                            [
                                ["week", "Semana"],
                                ["month", "Mes"],
                                ["agenda", "Agenda"],
                            ] as const
                        ).map(([value, label]) => (
                            <button
                                key={value}
                                aria-pressed={v_vista === value}
                                onClick={() => fn_asignarVista(value)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <div className={calendar.withRail}>
                <section
                    className={calendar.panel}
                    aria-label="Actividades del calendario"
                    aria-busy={v_estaCargando}
                >
                    <div className={calendar.period}>
                        <div className={calendar.range}>
                            <button
                                className={calendar.arrow}
                                onClick={() => fn_asignarAncla(fn_moverCalendario(v_ancla, v_vista, -1))}
                                aria-label={v_vista === "month" ? "Mes anterior" : "Semana anterior"}
                            >
                                ‹
                            </button>
                            <h2>{v_etiquetaRango}</h2>
                            <button
                                className={calendar.arrow}
                                onClick={() => fn_asignarAncla(fn_moverCalendario(v_ancla, v_vista, 1))}
                                aria-label={v_vista === "month" ? "Mes siguiente" : "Semana siguiente"}
                            >
                                ›
                            </button>
                        </div>
                        <div className={calendar.dateTools}>
                            {v_vista === "week" && (
                                <label className={calendar.weekends}>
                                    <input
                                        type="checkbox"
                                        checked={v_incluyeFinesSemana}
                                        onChange={(e) => fn_asignarIncluyeFinesSemana(e.target.checked)}
                                    />
                                    Fin de semana
                                </label>
                            )}
                            <label className={calendar.date} hidden>
                                <span>Ir a fecha</span>
                                <input
                                    type="date"
                                    value={v_ancla}
                                    onChange={(e) => {
                                        if (e.target.value) {
                                            fn_asignarAncla(e.target.value);
                                            if (new Date(e.target.value + "T12:00:00Z").getUTCDay() % 6 === 0)
                                                fn_asignarIncluyeFinesSemana(true);
                                        }
                                    }}
                                />
                            </label>
                        </div>
                    </div>
                    {v_error && (
                        <p role="alert" className={styles.error}>
                            {v_error}{" "}
                            <button className={styles.link} onClick={() => fn_asignarRevision((n) => n + 1)}>
                                Reintentar calendario
                            </button>
                        </p>
                    )}
                    {v_estaCargando && <Esqueleto variant="block" label="Consultando actividades…" />}
                    {v_vista === "week" && (
                        <CalendarioSemanal
                            days={v_dias}
                            today={v_hoy}
                            records={v_visible}
                            onSelect={fn_asignarSeleccionado}
                            onCreate={v_puedeCrear ? fn_crear : undefined}
                            companyReadOnly={!v_datos!.actor.admin}
                        />
                    )}
                    {v_vista === "month" && (
                        <div
                            className={calendar.monthScroll}
                            role="region"
                            aria-label="Calendario mensual"
                            tabIndex={0}
                        >
                            <div className={calendar.month}>
                                {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((label) => (
                                    <strong className={calendar.monthHeading} key={label}>
                                        {label}
                                    </strong>
                                ))}
                                {fn_obtenerCeldasMes(v_ancla).map((date, index) => (
                                    <div
                                        key={date || "empty" + index}
                                        className={calendar.monthDay}
                                        aria-current={date === v_hoy ? "date" : undefined}
                                    >
                                        {date && (
                                            <>
                                                <div className={calendar.dayNumber}>
                                                    <strong>{Number(date.slice(-2))}</strong>
                                                    {v_puedeCrear && (
                                                        <button
                                                            onClick={() => fn_crear(date)}
                                                            aria-label={"Crear actividad el " + date}
                                                        >
                                                            ＋
                                                        </button>
                                                    )}
                                                </div>
                                                {fn_obtenerActividadesParaDia(v_visible, date).map(
                                                    ({ record }) => (
                                                        <button
                                                            className={calendar.activity}
                                                            data-scope={fn_obtenerAlcanceActividad(record)}
                                                            key={record.id}
                                                            onClick={() => fn_asignarSeleccionado(record)}
                                                        >
                                                            <strong>{record.nombre}</strong>
                                                            <span>
                                                                {fn_obtenerHoraActividad(record.datos.inicio)}
                                                            </span>
                                                        </button>
                                                    ),
                                                )}
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {v_vista === "agenda" && (
                        <ul className={calendar.agenda} aria-label="Agenda de actividades">
                            {v_ordenado.map((record) => (
                                <li key={record.id}>
                                    <button
                                        className={calendar.activity}
                                        data-scope={fn_obtenerAlcanceActividad(record)}
                                        onClick={() => fn_asignarSeleccionado(record)}
                                    >
                                        <div>
                                            <strong>{record.nombre}</strong>
                                            <span>
                                                {fn_obtenerFechaVisualizacion(record.datos.inicio)} –{" "}
                                                {fn_obtenerFechaVisualizacion(record.datos.fin)}
                                            </span>
                                        </div>
                                        <span>{NOMBRES_ALCANCE[fn_obtenerAlcanceActividad(record)]}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    {!v_estaCargando && !v_error && !v_visible.length && (
                        <p className={calendar.empty}>
                            {v_total === 0
                                ? v_vista === "month"
                                    ? "No hay actividades registradas para este mes."
                                    : "No hay actividades registradas para esta semana."
                                : v_registros.length < (v_total ?? 0)
                                  ? "No hay actividades de este alcance entre las que ya se cargaron."
                                  : "No hay actividades con los filtros seleccionados."}
                        </p>
                    )}
                    {v_vista === "week" && !v_incluyeFinesSemana && v_conteoFinSemana > 0 && (
                        <p className={calendar.status}>
                            Hay {v_conteoFinSemana} {v_conteoFinSemana === 1 ? "actividad" : "actividades"} el
                            fin de semana.{" "}
                            <button
                                className={styles.link}
                                onClick={() => fn_asignarIncluyeFinesSemana(true)}
                            >
                                Mostrar sábado y domingo
                            </button>
                        </p>
                    )}
                    <footer className={calendar.footer}>
                        <div className={calendar.legend}>
                            <span>Equipo: visibilidad restringida</span>
                            <span>General: {v_datos!.actor.admin ? "administración" : "consulta"}</span>
                            <span>Privada: solo dentro de tu alcance</span>
                        </div>
                        <span>
                            {v_total === null
                                ? v_estaCargando
                                    ? "Consultando el periodo…"
                                    : "Total de actividades no disponible"
                                : `${v_registros.length} de ${v_total} actividades cargadas`}
                        </span>
                        {v_total !== null && v_registros.length < v_total && (
                            <Boton
                                variant="outlined"
                                className={calendar.compact}
                                state={v_estaCargando ? "loading" : "default"}
                                onClick={() => {
                                    if (v_controlador.current && !v_estaCargando)
                                        void fn_cargar(
                                            v_registros.length,
                                            v_controlador.current.signal,
                                            v_generacion.current,
                                        );
                                }}
                            >
                                Cargar más actividades
                            </Boton>
                        )}
                    </footer>
                </section>
                {
                    <RielCalendario
                        anchor={v_ancla}
                        today={v_hoy}
                        from={v_desde}
                        to={v_hasta}
                        records={v_registros.filter(fn_esActividadValida)}
                        scopes={v_alcances}
                        scopeLabels={{
                            EQUIPO: v_datos!.actor.admin
                                ? "Equipos"
                                : v_datos!.memberships.length > 1
                                  ? "Mis equipos"
                                  : "Mi equipo",
                            EMPRESA: "General de la empresa",
                            PRIVADA: "Privadas",
                        }}
                        onToggleScope={(scope) =>
                            fn_asignarAlcances((old) =>
                                old.includes(scope) ? old.filter((x) => x !== scope) : [...old, scope],
                            )
                        }
                        onPick={(day) => {
                            fn_asignarAncla(day);
                            if (new Date(day + "T12:00:00Z").getUTCDay() % 6 === 0)
                                fn_asignarIncluyeFinesSemana(true);
                        }}
                        onSelect={fn_asignarSeleccionado}
                    />
                }
            </div>
            {v_edicion !== undefined && (
                <EditorRegistro
                    type="actividades"
                    record={v_edicion || undefined}
                    initial={v_inicial}
                    onClose={() => fn_asignarEdicion(undefined)}
                    onSaved={() => {
                        fn_asignarEdicion(undefined);
                        fn_asignarSeleccionado(null);
                        fn_asignarRevision((n) => n + 1);
                    }}
                />
            )}
            {v_seleccionado && v_edicion === undefined && (
                <DetalleRegistro
                    type="actividades"
                    record={v_seleccionado}
                    onClose={() => fn_asignarSeleccionado(null)}
                    onEdit={() => fn_asignarEdicion(v_seleccionado)}
                    onChanged={() => fn_asignarRevision((n) => n + 1)}
                />
            )}
        </section>
    );
}
