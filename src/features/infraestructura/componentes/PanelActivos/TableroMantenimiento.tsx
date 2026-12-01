"use client";
import { useMemo, useState } from "react";
import { useConsultasPlataforma } from "@/compartido/plataforma/consulta";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { fn_obtenerFechaVisualizacion } from "@/compartido/utilidades/obtenerFechaVisualizacion";
import { DetalleRegistro } from "@/features/registros/componentes/EspacioRecurso/DetalleRegistro";
import { EditorRegistro } from "@/features/registros/componentes/EspacioRecurso/EditorRegistro";
import { fn_obtenerDiasDesdeHoy, fn_obtenerUltimoPorActivo, fn_obtenerDiasRelativos } from "./fechasActivo";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import styles from "./PanelActivos.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const TIPO: Record<string, [string, string]> = {
    PREVENTIVO: ["Preventivo", "info"],
    CORRECTIVO: ["Correctivo", "warning"],
    VISITA_TECNICA: ["Visita técnica", "neutral"],
};

/** Mantenimientos como tablero de lo que vence, lo que viene y lo hecho. */
export function TableroMantenimiento({
    onShowTable,
    onChanged,
}: {
    onShowTable: () => void;
    onChanged?: () => void;
}) {
    const { data: v_datos } = usePlataforma();
    // Las listas no traen nombres de referencias; se resuelven con fichas y ubicaciones.
    const [v_seleccionado, fn_asignarSeleccionado] = useState<RegistroPlataforma | null>(null);
    const [v_editando, fn_asignarEditando] = useState<RegistroPlataforma | null | undefined>(undefined);
    const v_puedeCrear = !!v_datos?.definitions.intervenciones?.actions.INSERTAR;

    const v_listas = useConsultasPlataforma<ResultadoPagina<RegistroPlataforma>>([
        "/records/intervenciones?limit=100",
        "/records/activos?limit=100",
        "/records/instalaciones?limit=100",
    ]);
    const [v_trabajo, v_activos, v_sitios] = v_listas.data;
    const v_filas = v_trabajo?.items ?? null;
    const v_nombres = useMemo(
        () =>
            Object.fromEntries(
                [...(v_activos?.items ?? []), ...(v_sitios?.items ?? [])].map((x) => [x.id, x.nombre]),
            ) as Record<string, string>,
        [v_activos, v_sitios],
    );
    // Sin la lista de mantenimientos no hay tablero; las demás solo aportan nombres.
    const v_error =
        !v_listas.pending && !v_trabajo
            ? v_listas.error instanceof Error
                ? v_listas.error.message
                : "No se pudieron cargar los mantenimientos."
            : "";

    const v_ultimo = fn_obtenerUltimoPorActivo(v_filas || []).map((r) => ({
        r,
        due: fn_obtenerDiasDesdeHoy(r.datos.proximaRevision),
    }));
    const v_vencido = v_ultimo.filter((x) => x.due !== null && x.due < 0).sort((a, b) => a.due! - b.due!);
    const v_proximo = v_ultimo
        .filter((x) => x.due !== null && x.due >= 0 && x.due <= 30)
        .sort((a, b) => a.due! - b.due!);
    const v_reciente = [...(v_filas || [])]
        .sort((a, b) => String(b.datos.fecha).localeCompare(String(a.datos.fecha)))
        .slice(0, 6);

    const fn_obtenerTarjeta = (r: RegistroPlataforma, note: string, tone?: string) => {
        const [v_etiqueta, v_tonoTipo] = TIPO[String(r.datos.tipo)] || [
            String(r.datos.tipo || "Registro"),
            "neutral",
        ];
        return (
            <li key={r.id}>
                <button
                    type="button"
                    className={styles.workCard}
                    data-tone={tone}
                    onClick={() => fn_asignarSeleccionado(r)}
                >
                    <span className={styles.workTop}>
                        <span className={common.chip} data-tone={v_tonoTipo}>
                            {v_etiqueta}
                        </span>
                        <span className={styles.when} data-tone={tone}>
                            {note}
                        </span>
                    </span>
                    <strong>{r.nombre}</strong>
                    <small>
                        {v_nombres[String(r.datos.activoId)] ||
                            r.labels?.activoId ||
                            "Bien sin ficha vinculada"}
                    </small>
                    {(v_nombres[String(r.datos.instalacionId)] || r.labels?.instalacionId) && (
                        <small className={styles.who}>
                            {v_nombres[String(r.datos.instalacionId)] || r.labels?.instalacionId}
                        </small>
                    )}
                </button>
            </li>
        );
    };

    return (
        <section className={styles.board} aria-label="Mantenimientos y visitas">
            <div className={styles.boardHead}>
                <p className={common.muted}>
                    La próxima revisión de cada bien se toma de su último mantenimiento registrado.
                </p>
                <div className={common.actions}>
                    <Boton variant="outlined" onClick={onShowTable}>
                        Ver todos como tabla
                    </Boton>
                    {v_puedeCrear && (
                        <Boton onClick={() => fn_asignarEditando(null)}>Registrar mantenimiento</Boton>
                    )}
                </div>
            </div>
            {v_error && (
                <p role="alert" className={common.error}>
                    {v_error}
                </p>
            )}
            {v_filas === null && !v_error && (
                <Esqueleto variant="cards" rows={3} label="Consultando mantenimientos…" />
            )}
            {v_filas && (
                <div className={styles.lanes}>
                    <div className={styles.lane} data-tone="danger">
                        <h3>
                            Revisión vencida <span>{v_vencido.length}</span>
                        </h3>
                        <ul>
                            {v_vencido.map(({ r, due }) =>
                                fn_obtenerTarjeta(
                                    r,
                                    `Venció ${fn_obtenerDiasRelativos(due).toLowerCase()}`,
                                    "danger",
                                ),
                            )}
                            {!v_vencido.length && (
                                <li className={styles.laneEmpty}>Ningún bien con revisión vencida.</li>
                            )}
                        </ul>
                    </div>
                    <div className={styles.lane} data-tone="warning">
                        <h3>
                            Próximos 30 días <span>{v_proximo.length}</span>
                        </h3>
                        <ul>
                            {v_proximo.map(({ r, due }) =>
                                fn_obtenerTarjeta(r, fn_obtenerDiasRelativos(due), "warning"),
                            )}
                            {!v_proximo.length && (
                                <li className={styles.laneEmpty}>Sin revisiones en los próximos 30 días.</li>
                            )}
                        </ul>
                    </div>
                    <div className={styles.lane} data-tone="neutral">
                        <h3>
                            Trabajo reciente <span>{v_reciente.length}</span>
                        </h3>
                        <ul>
                            {v_reciente.map((r) =>
                                fn_obtenerTarjeta(
                                    r,
                                    fn_obtenerFechaVisualizacion(String(r.datos.fecha)).split(",")[0],
                                ),
                            )}
                            {!v_reciente.length && (
                                <li className={styles.laneEmpty}>
                                    Todavía no hay mantenimientos registrados.
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
            )}
            {v_editando !== undefined && (
                <EditorRegistro
                    type="intervenciones"
                    record={v_editando || undefined}
                    onClose={() => fn_asignarEditando(undefined)}
                    onSaved={() => {
                        fn_asignarEditando(undefined);
                        fn_asignarSeleccionado(null);
                        void v_listas.refetch();
                        onChanged?.();
                    }}
                />
            )}
            {v_seleccionado && v_editando === undefined && (
                <DetalleRegistro
                    type="intervenciones"
                    record={v_seleccionado}
                    onClose={() => fn_asignarSeleccionado(null)}
                    onEdit={(r) => fn_asignarEditando(r)}
                    onChanged={() => {
                        void v_listas.refetch();
                        onChanged?.();
                    }}
                />
            )}
        </section>
    );
}
export default TableroMantenimiento;
