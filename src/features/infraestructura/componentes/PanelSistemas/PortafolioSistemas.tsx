"use client";
import { useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerDiasDesdeHoy } from "../PanelActivos/fechasActivo";
import { EditorRegistro } from "@/features/registros/componentes/EspacioRecurso/EditorRegistro";
import {
    ENTORNOS,
    ETIQUETA_ENTORNO,
    RESULTADO,
    GRAVEDAD,
    fn_esIncidenteAbierto,
    fn_obtenerUltimoDespliegue,
    usePortafolio,
} from "./datosSistemas";
import { ExpedienteSistema } from "./ExpedienteSistema";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import tiles from "../PanelActivos/PanelActivos.module.scss";
import styles from "./PanelSistemas.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const SALUD: Record<string, string> = { ok: "Operativo", warn: "Revisar", down: "Sin datos" };
const fn_formatearHaceCorto = (days: number | null) =>
    days === null ? "—" : days === 0 ? "hoy" : days === -1 ? "ayer" : `${-days} d`;

/** Los sistemas a cargo como portafolio, con su salud operativa a la vista. */
export function PortafolioSistemas({ onShowRecords }: { onShowRecords: () => void }) {
    const { data: v_contexto } = usePlataforma();
    const [v_revision, fn_asignarRevision] = useState(0);
    const { data: v_datos, error: v_error } = usePortafolio(v_revision);
    const [v_consulta, fn_asignarConsulta] = useState("");
    const [v_filtro, fn_asignarFiltro] = useState<"todos" | "incidentes" | "fallos">("todos");
    const [v_abierto, fn_asignarAbierto] = useState<RegistroPlataforma | null>(null);
    const [v_estaCreando, fn_asignarEstaCreando] = useState(false);
    const v_puedeCrear = !!v_contexto?.definitions.aplicaciones?.actions.INSERTAR;

    if (v_error)
        return (
            <p role="alert" className={common.error}>
                {v_error}
            </p>
        );
    if (!v_datos)
        return <Esqueleto variant="cards" rows={4} label="Consultando el portafolio de sistemas…" />;

    const v_incidentesAbiertos = v_datos.incidents.filter(fn_esIncidenteAbierto);
    const v_grave = v_incidentesAbiertos.filter((i) => (GRAVEDAD[String(i.datos.severidad)]?.[2] || 0) >= 3);
    const v_desplieguesRecientes = v_datos.deploys.filter(
        (d) => (fn_obtenerDiasDesdeHoy(d.datos.fecha) ?? -99) >= -30,
    );
    const v_desplieguesIncorrectos = v_desplieguesRecientes.filter((d) => d.datos.resultado !== "CORRECTO");
    const fn_esProduccionRota = (appId: string) => {
        const v_d = fn_obtenerUltimoDespliegue(v_datos.deploys, appId, "PRODUCCION");
        return v_d && v_d.datos.resultado !== "CORRECTO";
    };
    const v_apps = v_datos.apps
        .filter((a) =>
            `${a.nombre} ${a.datos.codigo || ""}`.toLowerCase().includes(v_consulta.trim().toLowerCase()),
        )
        .filter((a) =>
            v_filtro === "incidentes"
                ? v_incidentesAbiertos.some((i) => i.datos.aplicacionId === a.id)
                : v_filtro === "fallos"
                  ? v_datos.deploys.some(
                        (d) =>
                            d.datos.aplicacionId === a.id &&
                            d.datos.resultado !== "CORRECTO" &&
                            (fn_obtenerDiasDesdeHoy(d.datos.fecha) ?? -99) >= -30,
                    )
                  : true,
        )
        // Lo que requiere atención primero: incidentes graves y producción revertida o fallida.
        .sort((a, b) => {
            const fn_obtenerPeso = (x: RegistroPlataforma) =>
                v_incidentesAbiertos
                    .filter((i) => i.datos.aplicacionId === x.id)
                    .reduce((n, i) => n + (GRAVEDAD[String(i.datos.severidad)]?.[2] || 0), 0) +
                (fn_esProduccionRota(x.id) ? 5 : 0);
            return fn_obtenerPeso(b) - fn_obtenerPeso(a) || a.nombre.localeCompare(b.nombre);
        });

    return (
        <section className={styles.portfolio} aria-label="Portafolio de sistemas">
            <div className={tiles.overview} role="group" aria-label="Resumen del portafolio">
                <button
                    type="button"
                    className={tiles.tile}
                    data-tone="info"
                    onClick={() => fn_asignarFiltro("todos")}
                >
                    <span className={tiles.tileLabel}>Sistemas a cargo</span>
                    <strong>{v_datos.apps.length}</strong>
                    <small>{Object.keys(v_datos.servers).length} servidores asociados</small>
                </button>
                <button
                    type="button"
                    className={tiles.tile}
                    data-tone={v_grave.length ? "danger" : "neutral"}
                    onClick={() => fn_asignarFiltro("incidentes")}
                >
                    <span className={tiles.tileLabel}>Incidentes abiertos</span>
                    <strong>{v_incidentesAbiertos.length}</strong>
                    <small>
                        {v_grave.length ? `${v_grave.length} altos o críticos` : "Ninguno alto o crítico"}
                    </small>
                </button>
                <button
                    type="button"
                    className={tiles.tile}
                    data-tone="neutral"
                    onClick={() => fn_asignarFiltro("todos")}
                >
                    <span className={tiles.tileLabel}>Despliegues · 30 días</span>
                    <strong>{v_desplieguesRecientes.length}</strong>
                    <small>En todos los entornos</small>
                </button>
                <button
                    type="button"
                    className={tiles.tile}
                    data-tone={v_desplieguesIncorrectos.length ? "warning" : "neutral"}
                    onClick={() => fn_asignarFiltro("fallos")}
                >
                    <span className={tiles.tileLabel}>Fallidos o revertidos</span>
                    <strong>{v_desplieguesIncorrectos.length}</strong>
                    <small>Últimos 30 días</small>
                </button>
            </div>
            <div className={styles.bar}>
                <input
                    type="search"
                    className={styles.search}
                    placeholder="Buscar sistema por nombre o código…"
                    aria-label="Buscar sistema"
                    value={v_consulta}
                    onChange={(e) => fn_asignarConsulta(e.target.value)}
                />
                <div className={styles.filters} role="group" aria-label="Filtrar sistemas">
                    {(
                        [
                            ["todos", "Todos"],
                            ["incidentes", "Con incidentes"],
                            ["fallos", "Con despliegues con problemas"],
                        ] as const
                    ).map(([id, label]) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={v_filtro === id}
                            onClick={() => fn_asignarFiltro(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <div className={common.actions}>
                    <Boton variant="outlined" onClick={onShowRecords}>
                        Ver registros
                    </Boton>
                    {v_puedeCrear && (
                        <Boton onClick={() => fn_asignarEstaCreando(true)}>Registrar sistema</Boton>
                    )}
                </div>
            </div>
            <div className={styles.grid}>
                {v_apps.map((a) => {
                    const v_incidentes = v_incidentesAbiertos.filter((i) => i.datos.aplicacionId === a.id);
                    const v_peor = v_incidentes.reduce<string | null>(
                        (w, i) =>
                            (GRAVEDAD[String(i.datos.severidad)]?.[2] || 0) > (GRAVEDAD[w || ""]?.[2] || 0)
                                ? String(i.datos.severidad)
                                : w,
                        null,
                    );
                    const v_servidor = v_datos.servers[String(a.datos.servidorId || "")];
                    const v_repositorios = v_datos.repos.filter((r) => r.datos.aplicacionId === a.id).length;
                    return (
                        <button
                            key={a.id}
                            type="button"
                            className={styles.card}
                            data-alert={
                                (v_peor && GRAVEDAD[v_peor][2] >= 3) || fn_esProduccionRota(a.id) || undefined
                            }
                            onClick={() => fn_asignarAbierto(a)}
                        >
                            <span className={styles.cardHead}>
                                <span className={styles.monogram} aria-hidden="true">
                                    {a.nombre
                                        .split(/\s+/)
                                        .slice(0, 2)
                                        .map((w) => w[0])
                                        .join("")
                                        .toUpperCase()}
                                </span>
                                <span className={styles.cardTitle}>
                                    <strong>{a.nombre}</strong>
                                    <small>{String(a.datos.codigo || "Sin código")}</small>
                                </span>
                                {v_servidor && (
                                    <span
                                        className={styles.health}
                                        data-health={v_servidor.health}
                                        title={`${v_servidor.name}: ${SALUD[v_servidor.health]}`}
                                    >
                                        {SALUD[v_servidor.health]}
                                    </span>
                                )}
                            </span>
                            <span className={styles.envs}>
                                {ENTORNOS.map((env) => {
                                    const v_d = fn_obtenerUltimoDespliegue(v_datos.deploys, a.id, env);
                                    const [v_etiqueta, v_tono] = v_d
                                        ? RESULTADO[String(v_d.datos.resultado)] || ["Registrado", "neutral"]
                                        : ["Sin despliegue", "none"];
                                    return (
                                        <span key={env} className={styles.env} data-tone={v_tono}>
                                            <small>{ETIQUETA_ENTORNO[env]}</small>
                                            <code>{v_d ? String(v_d.datos.revision) : "—"}</code>
                                            <em>
                                                {v_d
                                                    ? `${v_etiqueta} · ${fn_formatearHaceCorto(fn_obtenerDiasDesdeHoy(v_d.datos.fecha))}`
                                                    : v_etiqueta}
                                            </em>
                                        </span>
                                    );
                                })}
                            </span>
                            <span className={styles.cardFoot}>
                                {v_incidentes.length ? (
                                    <span className={common.chip} data-tone={GRAVEDAD[v_peor || "BAJA"][1]}>
                                        {v_incidentes.length}{" "}
                                        {v_incidentes.length === 1
                                            ? "incidente abierto"
                                            : "incidentes abiertos"}
                                        {v_peor ? ` · ${GRAVEDAD[v_peor][0].toLowerCase()}` : ""}
                                    </span>
                                ) : (
                                    <span className={common.chip} data-tone="success">
                                        Sin incidentes
                                    </span>
                                )}
                                <span className={styles.meta}>
                                    {v_repositorios} {v_repositorios === 1 ? "repositorio" : "repositorios"}
                                    {v_servidor ? ` · ${v_servidor.name}` : ""}
                                </span>
                            </span>
                        </button>
                    );
                })}
                {!v_apps.length && (
                    <p className={styles.empty}>Ningún sistema coincide con la búsqueda o el filtro.</p>
                )}
            </div>
            {v_abierto && (
                <ExpedienteSistema
                    app={v_abierto}
                    portfolio={v_datos}
                    onClose={() => fn_asignarAbierto(null)}
                    onChanged={() => fn_asignarRevision((r) => r + 1)}
                />
            )}
            {v_estaCreando && (
                <EditorRegistro
                    type="aplicaciones"
                    onClose={() => fn_asignarEstaCreando(false)}
                    onSaved={() => {
                        fn_asignarEstaCreando(false);
                        fn_asignarRevision((r) => r + 1);
                    }}
                />
            )}
        </section>
    );
}
export default PortafolioSistemas;
