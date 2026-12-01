"use client";
import { useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { useState } from "react";
import { Boton } from "@/components/atoms/Boton";
import { VentanaEmergente } from "@/components/atoms/VentanaEmergente";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerDiasDesdeHoy, fn_obtenerDiasRelativos } from "../PanelActivos/fechasActivo";
import { DetalleRegistro } from "@/features/registros/componentes/EspacioRecurso/DetalleRegistro";
import { EditorRegistro } from "@/features/registros/componentes/EspacioRecurso/EditorRegistro";
import {
    ENTORNOS,
    ETIQUETA_ENTORNO,
    RESULTADO,
    GRAVEDAD,
    fn_esIncidenteAbierto,
    fn_obtenerUltimoDespliegue,
    type Portafolio,
} from "./datosSistemas";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import styles from "./PanelSistemas.module.scss";

type Sub = { type: string; record: RegistroPlataforma };

/** Expediente de un sistema: enlaces, servidor, entornos, repositorios, despliegues, incidentes y esquemas. */
export function ExpedienteSistema({
    app,
    portfolio,
    onClose,
    onChanged,
}: {
    app: RegistroPlataforma;
    portfolio: Portafolio;
    onClose: () => void;
    onChanged: () => void;
}) {
    const { data: v_datos } = usePlataforma();
    const [v_sub, fn_asignarSub] = useState<Sub | null>(null);
    const [v_creacion, fn_asignarCreacion] = useState<string | null>(null);
    const [v_editando, fn_asignarEditando] = useState<Sub | null>(null);
    // El detalle trae los nombres de las referencias (responsable, servidor).
    const v_consultaDetalle = useConsultaPlataforma<RegistroPlataforma>(`/records/aplicaciones/${app.id}`, {
        placeholderData: app,
    });
    const v_detalle = v_consultaDetalle.data ?? app;
    const fn_puede = (type: string, action: "INSERTAR" | "EDITAR") =>
        !!v_datos?.definitions[type]?.actions[action];
    const v_repositorios = portfolio.repos.filter((r) => r.datos.aplicacionId === app.id);
    const v_despliegues = portfolio.deploys
        .filter((d) => d.datos.aplicacionId === app.id)
        .sort((a, b) => String(b.datos.fecha).localeCompare(String(a.datos.fecha)));
    const v_incidentes = portfolio.incidents
        .filter((i) => i.datos.aplicacionId === app.id)
        .sort(
            (a, b) =>
                Number(fn_esIncidenteAbierto(b)) - Number(fn_esIncidenteAbierto(a)) ||
                (GRAVEDAD[String(b.datos.severidad)]?.[2] || 0) -
                    (GRAVEDAD[String(a.datos.severidad)]?.[2] || 0),
        );
    const v_esquemas = portfolio.schemas.filter((s) => s.datos.aplicacionId === app.id);
    const v_servidor = portfolio.servers[String(app.datos.servidorId || "")];
    const v_estaOcupado = !!(v_sub || v_creacion || v_editando);

    return (
        <>
            <VentanaEmergente
                isOpen={!v_estaOcupado}
                onClose={onClose}
                ariaLabel={"Expediente de " + app.nombre}
                className={styles.dossier}
            >
                <header className={styles.dossierHead}>
                    <span className={styles.monogram} aria-hidden="true">
                        {app.nombre
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join("")
                            .toUpperCase()}
                    </span>
                    <div>
                        <p className={styles.eyebrow}>Sistema · {String(app.datos.codigo || "Sin código")}</p>
                        <h2>{app.nombre}</h2>
                        {!!app.datos.descripcion && (
                            <p className={styles.lead}>{String(app.datos.descripcion)}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        className={styles.close}
                        onClick={onClose}
                        aria-label="Cerrar expediente"
                    >
                        ×
                    </button>
                </header>
                <div className={styles.dossierBody}>
                    <dl className={styles.facts}>
                        <div>
                            <dt>Responsable</dt>
                            <dd>{v_detalle.labels?.responsableId || "Sin asignar"}</dd>
                        </div>
                        <div>
                            <dt>Servidor</dt>
                            <dd>
                                {v_servidor ? (
                                    <span className={styles.health} data-health={v_servidor.health}>
                                        {v_servidor.name}
                                    </span>
                                ) : (
                                    v_detalle.labels?.servidorId || "Sin servidor"
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt>Enlaces</dt>
                            <dd className={styles.urls}>
                                {app.datos.frontUrl ? (
                                    <a href={String(app.datos.frontUrl)} target="_blank" rel="noreferrer">
                                        Aplicación ↗
                                    </a>
                                ) : null}
                                {app.datos.backUrl ? (
                                    <a href={String(app.datos.backUrl)} target="_blank" rel="noreferrer">
                                        API ↗
                                    </a>
                                ) : null}
                                {!app.datos.frontUrl && !app.datos.backUrl && "Sin enlaces"}
                            </dd>
                        </div>
                    </dl>

                    <section className={styles.block}>
                        <h3>Entornos</h3>
                        <div className={styles.envs}>
                            {ENTORNOS.map((env) => {
                                const v_d = fn_obtenerUltimoDespliegue(portfolio.deploys, app.id, env);
                                const [v_etiqueta, v_tono] = v_d
                                    ? RESULTADO[String(v_d.datos.resultado)] || ["Registrado", "neutral"]
                                    : ["Sin despliegue", "none"];
                                return (
                                    <span key={env} className={styles.env} data-tone={v_tono}>
                                        <small>{ETIQUETA_ENTORNO[env]}</small>
                                        <code>{v_d ? String(v_d.datos.revision) : "—"}</code>
                                        <em>
                                            {v_d
                                                ? `${v_etiqueta} · ${fn_obtenerDiasRelativos(fn_obtenerDiasDesdeHoy(v_d.datos.fecha)).toLowerCase()}`
                                                : v_etiqueta}
                                        </em>
                                    </span>
                                );
                            })}
                        </div>
                    </section>

                    <div className={styles.columns}>
                        <section className={styles.block}>
                            <div className={styles.blockHead}>
                                <h3>
                                    Incidentes ({v_incidentes.filter(fn_esIncidenteAbierto).length} abiertos)
                                </h3>
                                {fn_puede("incidencias", "INSERTAR") && (
                                    <button
                                        type="button"
                                        className={common.link}
                                        onClick={() => fn_asignarCreacion("incidencias")}
                                    >
                                        + Registrar incidente
                                    </button>
                                )}
                            </div>
                            <ul className={styles.rows}>
                                {v_incidentes.map((i) => {
                                    const [v_etiqueta, v_tono] = GRAVEDAD[String(i.datos.severidad)] || [
                                        "Sin severidad",
                                        "neutral",
                                    ];
                                    const v_estaAbierto = fn_esIncidenteAbierto(i);
                                    return (
                                        <li key={i.id} data-closed={!v_estaAbierto || undefined}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    fn_asignarSub({ type: "incidencias", record: i })
                                                }
                                            >
                                                <span
                                                    className={common.chip}
                                                    data-tone={v_estaAbierto ? v_tono : "neutral"}
                                                >
                                                    {v_estaAbierto ? v_etiqueta : "Cerrado"}
                                                </span>
                                                <span className={styles.rowText}>
                                                    {i.nombre}
                                                    <small>
                                                        {fn_obtenerDiasRelativos(
                                                            fn_obtenerDiasDesdeHoy(i.creadoEn),
                                                        )}
                                                        {i.datos.ticketId
                                                            ? ` · Ticket #${String(i.datos.ticketId)}`
                                                            : ""}
                                                    </small>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                                {!v_incidentes.length && (
                                    <li className={styles.none}>Sin incidentes registrados.</li>
                                )}
                            </ul>
                        </section>
                        <section className={styles.block}>
                            <div className={styles.blockHead}>
                                <h3>Despliegues</h3>
                                {fn_puede("despliegues", "INSERTAR") && (
                                    <button
                                        type="button"
                                        className={common.link}
                                        onClick={() => fn_asignarCreacion("despliegues")}
                                    >
                                        + Registrar despliegue
                                    </button>
                                )}
                            </div>
                            <ol className={styles.timeline}>
                                {v_despliegues.slice(0, 6).map((d) => {
                                    const [v_etiqueta, v_tono] = RESULTADO[String(d.datos.resultado)] || [
                                        "Registrado",
                                        "neutral",
                                    ];
                                    return (
                                        <li key={d.id} data-tone={v_tono}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    fn_asignarSub({ type: "despliegues", record: d })
                                                }
                                            >
                                                <code>{String(d.datos.revision)}</code>
                                                <span className={styles.rowText}>
                                                    {ETIQUETA_ENTORNO[String(d.datos.entorno)] ||
                                                        String(d.datos.entorno)}{" "}
                                                    · {v_etiqueta}
                                                    <small>
                                                        {fn_obtenerDiasRelativos(
                                                            fn_obtenerDiasDesdeHoy(d.datos.fecha),
                                                        )}
                                                    </small>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                                {!v_despliegues.length && (
                                    <li className={styles.none}>Sin despliegues registrados.</li>
                                )}
                            </ol>
                        </section>
                    </div>

                    <div className={styles.columns}>
                        <section className={styles.block}>
                            <h3>Repositorios</h3>
                            <ul className={styles.rows}>
                                {v_repositorios.map((r) => (
                                    <li key={r.id}>
                                        <button
                                            type="button"
                                            onClick={() => fn_asignarSub({ type: "repositorios", record: r })}
                                        >
                                            <span className={common.chip}>
                                                {String(r.datos.componente || "OTRO")}
                                            </span>
                                            <span className={styles.rowText}>
                                                {r.nombre}
                                                <small>Rama {String(r.datos.rama || "—")}</small>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                                {!v_repositorios.length && (
                                    <li className={styles.none}>Sin repositorios vinculados.</li>
                                )}
                            </ul>
                        </section>
                        <section className={styles.block}>
                            <h3>Esquemas Oracle</h3>
                            <ul className={styles.rows}>
                                {v_esquemas.map((s) => (
                                    <li key={s.id}>
                                        <button
                                            type="button"
                                            onClick={() => fn_asignarSub({ type: "esquemas", record: s })}
                                        >
                                            <code>{String(s.datos.owner || "—")}</code>
                                            <span className={styles.rowText}>
                                                {s.nombre}
                                                {!!s.datos.descripcion && (
                                                    <small>{String(s.datos.descripcion)}</small>
                                                )}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                                {!v_esquemas.length && (
                                    <li className={styles.none}>Sin esquemas registrados.</li>
                                )}
                            </ul>
                        </section>
                    </div>
                </div>
                <footer className={styles.dossierFoot}>
                    <Boton
                        variant="outlined"
                        onClick={() => fn_asignarSub({ type: "aplicaciones", record: v_detalle })}
                    >
                        Ver ficha completa
                    </Boton>
                    {fn_puede("aplicaciones", "EDITAR") && (
                        <Boton
                            onClick={() => fn_asignarEditando({ type: "aplicaciones", record: v_detalle })}
                        >
                            Editar sistema
                        </Boton>
                    )}
                </footer>
            </VentanaEmergente>
            {v_sub && !v_editando && (
                <DetalleRegistro
                    type={v_sub.type}
                    record={v_sub.record}
                    onClose={() => fn_asignarSub(null)}
                    onEdit={(r) => fn_asignarEditando({ type: v_sub.type, record: r })}
                    onChanged={onChanged}
                />
            )}
            {(v_creacion || v_editando) && (
                <EditorRegistro
                    type={v_editando?.type || v_creacion!}
                    record={v_editando?.record}
                    initial={v_creacion ? { aplicacionId: app.id } : undefined}
                    onClose={() => {
                        fn_asignarCreacion(null);
                        fn_asignarEditando(null);
                    }}
                    onSaved={() => {
                        fn_asignarCreacion(null);
                        fn_asignarEditando(null);
                        fn_asignarSub(null);
                        onChanged();
                    }}
                />
            )}
        </>
    );
}
export default ExpedienteSistema;
