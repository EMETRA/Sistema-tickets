"use client";
import { useState } from "react";
import { useConsultasPlataforma } from "@/compartido/plataforma/consulta";
import { Boton } from "@/components/atoms/Boton";
import { usePlataforma } from "@/compartido/plataforma/contexto";
import type { ResultadoPagina, RegistroPlataforma } from "@/compartido/plataforma/tipos";
import { DetalleRegistro } from "@/features/registros/componentes/EspacioRecurso/DetalleRegistro";
import { EditorRegistro } from "@/features/registros/componentes/EspacioRecurso/EditorRegistro";
import common from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
import styles from "./PanelPersonas.module.scss";
import { Esqueleto } from "@/components/atoms/Esqueleto";

const ROL: Record<string, string> = {
    JEFATURA: "Jefatura",
    ASIGNADOR: "Asignación",
    TECNICO: "Técnicos",
    DESARROLLADOR: "Desarrollo",
    DEVOPS: "DevOps",
    MIEMBRO: "Miembros",
};
const fn_obtenerIniciales = (name: string) =>
    name
        .split(/\s+/)
        .filter((w) => w.length > 2)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase() || "?";

/** Los equipos de trabajo como tarjetas con su gente, sus jefaturas y su umbral de atención. */
export function TableroEquipos({
    revision: outer = 0,
    onShowTable,
}: {
    revision?: number;
    onShowTable: () => void;
}) {
    const { data: v_datos } = usePlataforma();
    const [v_seleccionado, fn_asignarSeleccionado] = useState<RegistroPlataforma | null>(null);
    const [v_editando, fn_asignarEditando] = useState<RegistroPlataforma | null | undefined>(undefined);
    const v_puedeCrear = !!v_datos?.definitions.equipos?.actions.INSERTAR;
    const v_listas = useConsultasPlataforma<ResultadoPagina<RegistroPlataforma>>(
        ["/records/equipos?limit=100", "/records/miembros?limit=100"],
        { revision: outer },
    );
    const v_equipos = v_listas.pending ? null : (v_listas.data[0]?.items ?? []);
    const v_miembros = v_listas.data[1]?.items ?? [];

    if (!v_equipos) return <Esqueleto variant="cards" rows={4} label="Consultando equipos…" />;
    return (
        <section className={styles.teams} aria-label="Equipos de trabajo">
            <div className={styles.bar}>
                <span className={styles.count}>
                    {v_equipos.length} {v_equipos.length === 1 ? "equipo" : "equipos"} · {v_miembros.length}{" "}
                    responsabilidades asignadas
                </span>
                <div className={common.actions}>
                    <Boton variant="outlined" onClick={onShowTable}>
                        Ver como tabla
                    </Boton>
                    {v_puedeCrear && <Boton onClick={() => fn_asignarEditando(null)}>Registrar equipo</Boton>}
                </div>
            </div>
            <div className={styles.teamGrid}>
                {v_equipos.map((t) => {
                    const v_personas = v_miembros.filter((m) => m.equipoId === t.id);
                    const v_cabezas = v_personas.filter((m) => m.datos.funcion === "JEFATURA");
                    const v_roles = Object.entries(
                        v_personas.reduce<Record<string, number>>((acc, m) => {
                            const v_clave = String(m.datos.funcion || "MIEMBRO");
                            acc[v_clave] = (acc[v_clave] || 0) + 1;
                            return acc;
                        }, {}),
                    ).sort(([a], [b]) => Object.keys(ROL).indexOf(a) - Object.keys(ROL).indexOf(b));
                    return (
                        <button
                            key={t.id}
                            type="button"
                            className={styles.team}
                            onClick={() => fn_asignarSeleccionado(t)}
                        >
                            <span className={styles.teamHead}>
                                <strong>{t.nombre}</strong>
                                {t.datos.informatica === true && (
                                    <span className={common.chip} data-tone="info">
                                        Atiende tickets
                                    </span>
                                )}
                            </span>
                            <span className={styles.teamMeta}>
                                {t.datos.unidadRh
                                    ? `Unidad RRHH ${String(t.datos.unidadRh)}`
                                    : "Sin unidad de RRHH vinculada"}
                                {t.datos.minutosAlerta
                                    ? ` · Primera atención en ${String(t.datos.minutosAlerta)} min`
                                    : ""}
                            </span>
                            <span className={styles.stack} aria-label={`${v_personas.length} personas`}>
                                {v_personas.slice(0, 6).map((m) => (
                                    <span
                                        key={m.id}
                                        className={styles.avatar}
                                        data-account
                                        title={m.nombre}
                                        aria-hidden="true"
                                    >
                                        {fn_obtenerIniciales(m.nombre)}
                                    </span>
                                ))}
                                {v_personas.length > 6 && (
                                    <span className={styles.avatar} aria-hidden="true">
                                        +{v_personas.length - 6}
                                    </span>
                                )}
                                <em>
                                    {v_personas.length} {v_personas.length === 1 ? "persona" : "personas"}
                                </em>
                            </span>
                            <span className={styles.roles}>
                                {v_roles.map(([role, n]) => (
                                    <span key={role}>
                                        {ROL[role] || role} <b>{n}</b>
                                    </span>
                                ))}
                                {!v_roles.length && <span>Sin responsabilidades asignadas</span>}
                            </span>
                            <span className={styles.heads}>
                                {v_cabezas.length
                                    ? `Jefatura: ${v_cabezas.map((h) => h.nombre).join(", ")}`
                                    : "Sin jefatura asignada"}
                            </span>
                        </button>
                    );
                })}
                {!v_equipos.length && <p className={styles.empty}>Todavía no hay equipos registrados.</p>}
            </div>
            {v_editando !== undefined && (
                <EditorRegistro
                    type="equipos"
                    record={v_editando || undefined}
                    onClose={() => fn_asignarEditando(undefined)}
                    onSaved={() => {
                        fn_asignarEditando(undefined);
                        fn_asignarSeleccionado(null);
                        void v_listas.refetch();
                    }}
                />
            )}
            {v_seleccionado && v_editando === undefined && (
                <DetalleRegistro
                    type="equipos"
                    record={v_seleccionado}
                    onClose={() => fn_asignarSeleccionado(null)}
                    onEdit={(r) => fn_asignarEditando(r)}
                    onChanged={() => void v_listas.refetch()}
                />
            )}
        </section>
    );
}
export default TableroEquipos;
