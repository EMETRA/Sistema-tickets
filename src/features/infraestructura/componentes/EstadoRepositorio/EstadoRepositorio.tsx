"use client";
import { useState } from "react";
import { fn_obtenerMensajeErrorConsulta, useConsultaPlataforma } from "@/compartido/plataforma/consulta";
import { Boton } from "@/components/atoms/Boton";
import { CampoPlataforma } from "@/components/molecules/CampoPlataforma/CampoPlataforma";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

type Instantanea = {
    disponible: boolean;
    estado: string;
    repositorio: string;
    url: string;
    rama: string;
    consultadoEn: string;
    archivado?: boolean;
    ultimoCommit?: {
        sha: string;
        mensaje: string;
        fecha: string | null;
        url: string;
    };
    comprobaciones?: {
        disponible: boolean;
        total?: number;
        items: { nombre: string; estado: string; resultado: string | null }[];
    };
    pullRequests?: {
        disponible: boolean;
        limitado?: boolean;
        items: {
            numero: number;
            titulo: string;
            borrador: boolean;
            url: string;
        }[];
    };
};
const ESTADOS: Record<string, string> = {
    SIN_CREDENCIAL:
        "La consulta de GitHub todavía no está conectada. Informática debe completar su configuración.",
    SIN_ACCESO: "GitHub no autorizó la consulta. Revisa el acceso de la integración al repositorio.",
    NO_ENCONTRADO_O_SIN_ACCESO:
        "El repositorio o la rama no está disponible para la integración. Comprueba el vínculo, la rama y sus permisos.",
    LIMITE_GITHUB: "GitHub alcanzó su límite de consultas. Intenta más tarde.",
    NO_DISPONIBLE: "No se pudo consultar GitHub. Conserva el vínculo y vuelve a intentar.",
};
function fn_verificarNombre(item: { estado: string; resultado: string | null }) {
    if (item.estado !== "completed") return item.estado === "in_progress" ? "En ejecución" : "Pendiente";
    return (
        (
            {
                success: "Correcta",
                failure: "Fallida",
                cancelled: "Cancelada",
                skipped: "Omitida",
                neutral: "Neutral",
                timed_out: "Tiempo agotado",
                action_required: "Requiere atención",
            } as Record<string, string>
        )[item.resultado || ""] || "Finalizada sin resultado informado"
    );
}
export function EstadoRepositorio({ initialId = "" }: { initialId?: string }) {
    const [v_id, fn_asignarId] = useState<unknown>(initialId);
    const v_repositorio = useConsultaPlataforma<Instantanea>(v_id ? "/repositories/" + v_id : null);
    const v_instantanea = v_repositorio.data ?? null;
    const v_estaCargando = v_repositorio.isFetching;
    const v_error = fn_obtenerMensajeErrorConsulta(v_repositorio.error);
    return (
        <section className={styles.page} aria-label="Estado de repositorios vinculados">
            <div className={styles.toolbar}>
                <div className={styles.search}>
                    <CampoPlataforma
                        field={{
                            key: "repositorioId",
                            label: "Repositorio vinculado",
                            type: "ref",
                            resource: "repositorios",
                        }}
                        value={v_id}
                        onChange={fn_asignarId}
                    />
                </div>
                <Boton
                    variant="outlined"
                    state={!v_id ? "disabled" : v_estaCargando ? "loading" : "default"}
                    onClick={() => void v_repositorio.refetch()}
                >
                    Consultar GitHub
                </Boton>
            </div>
            {!v_id && (
                <p className={styles.card}>
                    Selecciona un repositorio registrado para consultar la rama, el último commit, las
                    comprobaciones y sus pull requests.
                </p>
            )}
            {v_estaCargando && <Esqueleto variant="lines" rows={3} label="Consultando el repositorio…" />}
            {v_error && (
                <p className={styles.error} role="alert">
                    {v_error}
                </p>
            )}
            {v_instantanea && (
                <>
                    <section className={styles.card}>
                        <h2>{v_instantanea.repositorio}</h2>
                        <p>
                            Rama: <strong>{v_instantanea.rama}</strong>
                            {v_instantanea.archivado ? " · Repositorio archivado" : ""}
                        </p>
                        <p className={styles.muted}>
                            Consultado: {fn_obtenerFechaVisualizacion(v_instantanea.consultadoEn)}
                        </p>
                        {!v_instantanea.disponible ? (
                            <p role="status">{ESTADOS[v_instantanea.estado] || ESTADOS.NO_DISPONIBLE}</p>
                        ) : (
                            v_instantanea.ultimoCommit && (
                                <>
                                    <h3>Último commit de la rama</h3>
                                    <p>{v_instantanea.ultimoCommit.mensaje}</p>
                                    <p>
                                        <a
                                            className={styles.link}
                                            href={v_instantanea.ultimoCommit.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {v_instantanea.ultimoCommit.sha.slice(0, 12)}
                                        </a>{" "}
                                        · {fn_obtenerFechaVisualizacion(v_instantanea.ultimoCommit.fecha)}
                                    </p>
                                    <p className={styles.muted}>
                                        La versión que ejecuta cada servidor se consulta en Infraestructura y
                                        en los despliegues registrados.
                                    </p>
                                </>
                            )
                        )}
                    </section>
                    {v_instantanea.disponible && (
                        <div className={styles.grid}>
                            <section className={styles.card}>
                                <h2>Comprobaciones del commit</h2>
                                {!v_instantanea.comprobaciones?.disponible ? (
                                    <p>
                                        No se pudieron consultar las comprobaciones. Su resultado no está
                                        confirmado.
                                    </p>
                                ) : !v_instantanea.comprobaciones.items.length ? (
                                    <p>Este commit no tiene comprobaciones registradas.</p>
                                ) : (
                                    <ul className={styles.timeline}>
                                        {v_instantanea.comprobaciones.items.map((item, index) => (
                                            <li key={index}>
                                                <strong>{item.nombre}</strong>
                                                <p>{fn_verificarNombre(item)}</p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {(v_instantanea.comprobaciones?.total || 0) > 30 && (
                                    <p className={styles.muted}>
                                        Se muestran 30 de {v_instantanea.comprobaciones?.total}{" "}
                                        comprobaciones.
                                    </p>
                                )}
                            </section>
                            <section className={styles.card}>
                                <h2>Pull requests hacia {v_instantanea.rama}</h2>
                                {!v_instantanea.pullRequests?.disponible ? (
                                    <p>No se pudieron consultar los pull requests.</p>
                                ) : !v_instantanea.pullRequests.items.length ? (
                                    <p>No hay pull requests abiertos hacia esta rama.</p>
                                ) : (
                                    <ul className={styles.timeline}>
                                        {v_instantanea.pullRequests.items.map((item) => (
                                            <li key={item.numero}>
                                                <a
                                                    className={styles.link}
                                                    href={item.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    #{item.numero} · {item.titulo}
                                                </a>
                                                {item.borrador && <p>Borrador</p>}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {v_instantanea.pullRequests?.limitado && (
                                    <p className={styles.muted}>Se muestran los primeros 30 resultados.</p>
                                )}
                            </section>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
